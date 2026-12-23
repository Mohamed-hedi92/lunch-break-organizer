import type { TimeSlot, Weekday } from "./types.ts"

export const MIN_BREAK = 30
export const LUNCH_START = 11 * 60
export const LUNCH_END = 14 * 60 + 30

const WEEKDAY_SHORT: Record<string, Weekday> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const

export function berlinToday(now = new Date()): { weekday: Weekday; label: string } {
  const short = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Berlin",
    weekday: "short",
  }).format(now)
  const weekday = WEEKDAY_SHORT[short]
  if (weekday === undefined) {
    throw new Error(`Unknown weekday: ${short}`)
  }
  const label = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now)
  return { weekday, label }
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
