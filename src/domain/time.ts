import type { TimeSlot, Weekday } from "./types.ts"

export const MIN_BREAK = 30
export const LUNCH_START = 11 * 60
export const LUNCH_END = 14 * 60 + 30

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const

const DAY_MS = 24 * 60 * 60 * 1000

export type OfficeDay = {
  weekday: Weekday
  shortLabel: string
  label: string
  /** Reads naturally at the end of a sentence: "today" or "on Monday". */
  when: string
  isToday: boolean
}

/**
 * Monday to Friday in Berlin. On a weekend this is the coming week, because
 * the current one has no lunch left to plan.
 */
export function berlinWorkWeek(now = new Date()): OfficeDay[] {
  const today = berlinDate(now)
  const weekday = today.getUTCDay()
  const daysToMonday = weekday === 6 ? 2 : 1 - weekday

  return ([1, 2, 3, 4, 5] as const).map((day) => {
    const date = new Date(today.getTime() + (daysToMonday + day - 1) * DAY_MS)
    const isToday = day === weekday
    return {
      weekday: day,
      shortLabel: `${DAY_NAMES[day]} ${date.getUTCDate()}`,
      label: formatDate(date, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      when: isToday ? "today" : `on ${formatDate(date, { weekday: "long" })}`,
      isToday,
    }
  })
}

/** The Berlin calendar date as UTC midnight, so adding days ignores clock changes. */
function berlinDate(now: Date): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now)
  const read = (type: "year" | "month" | "day") =>
    Number(parts.find((part) => part.type === type)?.value)
  return new Date(Date.UTC(read("year"), read("month") - 1, read("day")))
}

function formatDate(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  }).format(date)
}

export function formatClock(min: number): string {
  const hours = Math.floor(min / 60)
  const minutes = min % 60
  return `${hours}:${minutes.toString().padStart(2, "0")}`
}

export function formatSpan(slot: TimeSlot): string {
  return `${formatClock(slot.startMin)}–${formatClock(slot.endMin)}`
}

export function workDaysLabel(days: readonly Weekday[]): string {
  const weekdays: Weekday[] = [1, 2, 3, 4, 5]
  const isWeek =
    days.length === weekdays.length && weekdays.every((day) => days.includes(day))
  if (isWeek) {
    return "Mon–Fri"
  }
  return days.map((day) => DAY_NAMES[day]).join(", ")
}

export function clipSlot(a: TimeSlot, b: TimeSlot): TimeSlot | null {
  const startMin = Math.max(a.startMin, b.startMin)
  const endMin = Math.min(a.endMin, b.endMin)
  if (endMin <= startMin) {
    return null
  }
  return { startMin, endMin }
}

export function slotInside(slot: TimeSlot, window: TimeSlot): boolean {
  return slot.startMin >= window.startMin && slot.endMin <= window.endMin
}

export function slotsOverlap(a: TimeSlot, b: TimeSlot): boolean {
  return a.startMin < b.endMin && b.startMin < a.endMin
}
