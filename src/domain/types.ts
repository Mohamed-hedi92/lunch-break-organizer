export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type Role = "full-time" | "part-time" | "working-student"

export type Diet = "omnivore" | "vegetarian" | "vegan"

export type Allergen = "nuts" | "gluten" | "lactose" | "shellfish" | "soy"

export type PlaceKind = "canteen" | "restaurant" | "takeaway"

export type Serves = "anything" | "vegetarian" | "vegan"

export type TimeSlot = {
  startMin: number
  endMin: number
}

export type Meeting = {
  weekday: Weekday
  startMin: number
  endMin: number
  title: string
}

export type Person = {
  id: string
  name: string
  team: string
  role: Role
  workDays: Weekday[]
  startMin: number
  endMin: number
  remoteDays: Weekday[]
  meetings: Meeting[]
  breakMin: number
  diet: Diet
  allergies: Allergen[]
  budgetEur: number
}

export type Place = {
  id: string
  name: string
  kind: PlaceKind
  area: string
  startMin: number
  endMin: number
  capacity: number
  priceEur: number
  unsafeFor: Allergen[]
  serves: Serves
}

export type LunchMatch = {
  person: Person
  place: Place
  slot: TimeSlot
  durationMin: number
  score: number
  durationNote: string
  dietNote: string | null
}

export type DayPlan =
  | {
      kind: "off"
      message: string
    }
  | {
      kind: "remote"
      message: string
    }
  | {
      kind: "no-window"
      message: string
    }
  | {
      kind: "ready"
      windows: TimeSlot[]
      matches: LunchMatch[]
      emptyMessage: string | null
    }

export type Presence = "off" | "remote" | "blocked" | "in-office"
