import {
  LUNCH_END,
  LUNCH_START,
  MIN_BREAK,
  clipSlot,
  formatClock,
  workDaysLabel,
} from "./time.ts"
import type {
  DayPlan,
  LunchMatch,
  Meeting,
  Person,
  Place,
  Presence,
  TimeSlot,
  Weekday,
} from "./types.ts"

const LUNCH_BAND: TimeSlot = { startMin: LUNCH_START, endMin: LUNCH_END }

export function freeWindows(person: Person, weekday: Weekday): TimeSlot[] {
  if (!person.workDays.includes(weekday) || person.remoteDays.includes(weekday)) {
    return []
  }

  const base = clipSlot(
    { startMin: person.startMin, endMin: person.endMin },
    LUNCH_BAND,
  )
  if (base === null || base.endMin - base.startMin < MIN_BREAK) {
    return []
  }

  const blocks = person.meetings
    .filter((meeting) => meeting.weekday === weekday)
    .map((meeting) => ({ startMin: meeting.startMin, endMin: meeting.endMin }))
    .sort((a, b) => a.startMin - b.startMin)

  const windows: TimeSlot[] = []
  let cursor = base.startMin
  for (const block of blocks) {
    const blockStart = Math.max(block.startMin, base.startMin)
    const blockEnd = Math.min(block.endMin, base.endMin)
    if (blockEnd <= cursor || blockStart >= base.endMin) {
      continue
    }
    if (blockStart - cursor >= MIN_BREAK) {
      windows.push({ startMin: cursor, endMin: blockStart })
    }
    cursor = Math.max(cursor, blockEnd)
  }
  if (base.endMin - cursor >= MIN_BREAK) {
    windows.push({ startMin: cursor, endMin: base.endMin })
  }
  return windows
}

export function presenceOf(person: Person, weekday: Weekday): Presence {
  if (!person.workDays.includes(weekday)) {
    return "off"
  }
  if (person.remoteDays.includes(weekday)) {
    return "remote"
  }
  if (freeWindows(person, weekday).length === 0) {
    return "blocked"
  }
  return "in-office"
}

function longestOverlap(a: TimeSlot[], b: TimeSlot[]): TimeSlot | null {
  let best: TimeSlot | null = null
  let bestLength = 0
  for (const left of a) {
    for (const right of b) {
      const shared = clipSlot(left, right)
      if (shared === null) {
        continue
      }
      const length = shared.endMin - shared.startMin
      if (length >= MIN_BREAK && length > bestLength) {
        best = shared
        bestLength = length
      }
    }
  }
  return best
}

function dietPoints(a: Person, b: Person, place: Place): number {
  let score = 0
  if (a.diet === b.diet) {
    score += a.diet === "omnivore" ? 1 : 2
  } else if (a.diet !== "omnivore" && b.diet !== "omnivore") {
    score += 1
  }
  const wantsVegan = a.diet === "vegan" || b.diet === "vegan"
  const wantsVegetarian = a.diet !== "omnivore" || b.diet !== "omnivore"
  if (wantsVegan && place.serves === "vegan") {
    score += 2
  } else if (wantsVegetarian && place.serves !== "anything") {
    score += 1
  }
  return score
}

function placeAllows(place: Place, a: Person, b: Person): boolean {
  if (place.capacity < 2) {
    return false
  }
  if (place.priceEur > a.budgetEur || place.priceEur > b.budgetEur) {
    return false
  }
  const blocked = new Set(place.unsafeFor)
  return (
    !a.allergies.some((allergen) => blocked.has(allergen)) &&
    !b.allergies.some((allergen) => blocked.has(allergen))
  )
}

function fitPlace(
  overlap: TimeSlot,
  place: Place,
  wanted: number,
): { slot: TimeSlot; durationMin: number; openFor: number } | null {
  const open = clipSlot(overlap, { startMin: place.startMin, endMin: place.endMin })
  if (open === null) {
    return null
  }
  const openFor = open.endMin - open.startMin
  if (openFor < MIN_BREAK) {
    return null
  }
  const durationMin = Math.min(wanted, openFor)
  if (durationMin < MIN_BREAK) {
    return null
  }
  return {
    slot: { startMin: open.startMin, endMin: open.startMin + durationMin },
    durationMin,
    openFor,
  }
}

function firstName(name: string): string {
  return name.split(" ")[0] ?? name
}

function durationNote(
  person: Person,
  other: Person,
  durationMin: number,
  openFor: number,
): string {
  if (durationMin === person.breakMin && person.breakMin <= other.breakMin) {
    return `Your break is ${person.breakMin} minutes.`
  }
  if (durationMin === other.breakMin && other.breakMin < person.breakMin) {
    return `${firstName(other.name)} has ${other.breakMin} minutes.`
  }
  if (durationMin === openFor) {
    return `The place is open for ${durationMin} minutes of the overlap.`
  }
  return `${durationMin} minutes in the time you both have.`
}

function dietNote(a: Person, b: Person, place: Place, points: number): string | null {
  if (points < 2) {
    return null
  }
  if (place.serves === "vegan" && (a.diet === "vegan" || b.diet === "vegan")) {
    return "Preference: vegan food ranks this place higher."
  }
  if (a.diet !== "omnivore" && a.diet === b.diet) {
    return `Preference: you both eat ${a.diet}, so this place ranks higher.`
  }
  return null
}

function bestPlace(
  person: Person,
  other: Person,
  overlap: TimeSlot,
  places: readonly Place[],
): LunchMatch | null {
  const wanted = Math.min(person.breakMin, other.breakMin)
  let best: LunchMatch | null = null
  for (const place of places) {
    if (!placeAllows(place, person, other)) {
      continue
    }
    const fitted = fitPlace(overlap, place, wanted)
    if (fitted === null) {
      continue
    }
    const points = dietPoints(person, other, place)
    const score = fitted.durationMin + points * 6
    const candidate: LunchMatch = {
      person: other,
      place,
      slot: fitted.slot,
      durationMin: fitted.durationMin,
      score,
      durationNote: durationNote(person, other, fitted.durationMin, fitted.openFor),
      dietNote: dietNote(person, other, place, points),
    }
    if (
      best === null ||
      candidate.score > best.score ||
      (candidate.score === best.score && place.priceEur < best.place.priceEur)
    ) {
      best = candidate
    }
  }
  return best
}

function lunchMeetings(person: Person, weekday: Weekday): Meeting[] {
  return person.meetings.filter(
    (meeting) =>
      meeting.weekday === weekday &&
      meeting.endMin > LUNCH_START &&
      meeting.startMin < LUNCH_END,
  )
}

export function planDay(
  person: Person,
  people: readonly Person[],
  places: readonly Place[],
  weekday: Weekday,
): DayPlan {
  if (!person.workDays.includes(weekday)) {
    return {
      kind: "off",
      message: `Your working days are ${workDaysLabel(person.workDays)}.`,
    }
  }
  if (person.remoteDays.includes(weekday)) {
    return {
      kind: "remote",
      message: "You work remotely that day. Remote days stay off the shared lunch list.",
    }
  }

  const windows = freeWindows(person, weekday)
  if (windows.length === 0) {
    const meetings = lunchMeetings(person, weekday)
    if (meetings.length === 0) {
      return {
        kind: "no-window",
        message: "Your hours leave less than 30 minutes between 11:00 and 14:30.",
      }
    }
    const listed = meetings
      .map((meeting) => `${meeting.title} ${formatClock(meeting.startMin)}–${formatClock(meeting.endMin)}`)
      .join(", ")
    return {
      kind: "no-window",
      message: `${listed} covers the lunch window. A break needs 30 clear minutes.`,
    }
  }

  const matches: LunchMatch[] = []
  let overlapCount = 0
  for (const other of people) {
    if (other.id === person.id) {
      continue
    }
    const shared = longestOverlap(windows, freeWindows(other, weekday))
    if (shared === null) {
      continue
    }
    overlapCount += 1
    const match = bestPlace(person, other, shared, places)
    if (match !== null) {
      matches.push(match)
    }
  }

  matches.sort(
    (a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name),
  )

  const emptyMessage =
    matches.length > 0
      ? null
      : overlapCount === 0
        ? "You have a lunch window, and nobody else in the office is free then."
        : `You overlap with ${overlapCount} ${overlapCount === 1 ? "person" : "people"}. No place is open for that slot, inside both budgets, and safe for both of you.`

  return { kind: "ready", windows, matches, emptyMessage }
}
