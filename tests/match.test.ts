import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { planDay, freeWindows } from "../src/domain/match.ts"
import { people, places } from "../src/domain/office.ts"
import { MIN_BREAK, slotInside, slotsOverlap } from "../src/domain/time.ts"
import type { LunchMatch, Person, Weekday } from "../src/domain/types.ts"

const WEDNESDAY: Weekday = 3
const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5]

function byId(id: string): Person {
  const person = people.find((candidate) => candidate.id === id)
  assert.ok(person, `missing ${id}`)
  return person
}

function assertValidMatch(person: Person, match: LunchMatch, weekday: Weekday): void {
  assert.notEqual(match.person.id, person.id)
  assert.ok(match.durationMin >= MIN_BREAK)
  assert.equal(match.slot.endMin - match.slot.startMin, match.durationMin)
  assert.ok(match.durationMin <= person.breakMin)
  assert.ok(match.durationMin <= match.person.breakMin)
  assert.ok(match.place.priceEur <= person.budgetEur)
  assert.ok(match.place.priceEur <= match.person.budgetEur)
  assert.ok(match.place.capacity >= 2)
  assert.ok(slotInside(match.slot, { startMin: match.place.startMin, endMin: match.place.endMin }))

  const ownWindows = freeWindows(person, weekday)
  const theirWindows = freeWindows(match.person, weekday)
  assert.ok(ownWindows.some((window) => slotInside(match.slot, window)))
  assert.ok(theirWindows.some((window) => slotInside(match.slot, window)))

  const blocked = new Set(match.place.unsafeFor)
  for (const allergen of [...person.allergies, ...match.person.allergies]) {
    assert.equal(blocked.has(allergen), false, allergen)
  }

  for (const colleague of [person, match.person]) {
    assert.equal(colleague.remoteDays.includes(weekday), false)
    assert.equal(colleague.workDays.includes(weekday), true)
    for (const meeting of colleague.meetings) {
      if (meeting.weekday !== weekday) {
        continue
      }
      assert.equal(
        slotsOverlap(match.slot, meeting),
        false,
        `${colleague.name} meeting ${meeting.title}`,
      )
    }
  }
}

describe("office data", () => {
  it("has 100 people and a handful of places", () => {
    assert.equal(people.length, 100)
    assert.equal(new Set(people.map((person) => person.id)).size, 100)
    assert.equal(new Set(people.map((person) => person.name)).size, 100)
    assert.ok(places.length >= 6)
    assert.ok(places.some((place) => place.kind === "canteen"))
    assert.ok(places.some((place) => place.kind === "takeaway"))
    assert.ok(places.some((place) => place.kind === "restaurant" && place.capacity === 6))
  })

  it("includes part-time, remote, meetings, and allergies", () => {
    assert.ok(people.some((person) => person.role === "part-time"))
    assert.ok(people.some((person) => person.role === "working-student"))
    assert.ok(people.some((person) => person.role === "full-time"))
    assert.ok(people.some((person) => person.remoteDays.length > 0))
    assert.ok(people.some((person) => person.meetings.length > 0))
    assert.ok(people.some((person) => person.allergies.length > 0))
    assert.ok(people.some((person) => person.workDays.length < 5))
  })
})

describe("wednesday lunch", () => {
  it("gives Lena a valid match for today", () => {
    const lena = byId("lena")
    const plan = planDay(lena, people, places, WEDNESDAY)
    assert.equal(plan.kind, "ready")
    if (plan.kind !== "ready") {
      return
    }
    assert.ok(plan.matches.length > 0)
    const first = plan.matches[0]
    assert.ok(first)
    assertValidMatch(lena, first, WEDNESDAY)
    for (const match of plan.matches) {
      assertValidMatch(lena, match, WEDNESDAY)
    }
  })

  it("keeps Sven home, Aylin off, and Tim in his workshop", () => {
    const sven = planDay(byId("sven"), people, places, WEDNESDAY)
    assert.equal(sven.kind, "remote")

    const aylin = planDay(byId("aylin"), people, places, WEDNESDAY)
    assert.equal(aylin.kind, "off")

    const tim = planDay(byId("tim"), people, places, WEDNESDAY)
    assert.equal(tim.kind, "no-window")
    if (tim.kind === "no-window") {
      assert.match(tim.message, /Workshop/)
    }
  })

  it("gives Pia no place inside a €6 budget", () => {
    const pia = byId("pia")
    const plan = planDay(pia, people, places, WEDNESDAY)
    assert.equal(plan.kind, "ready")
    if (plan.kind !== "ready") {
      return
    }
    assert.equal(plan.matches.length, 0)
    assert.match(plan.emptyMessage ?? "", /budget/i)
    assert.ok(places.every((place) => place.priceEur > pia.budgetEur))
  })

  it("keeps nut, gluten, and shellfish allergies out of unsafe kitchens", () => {
    for (const id of ["nora", "emil", "farid", "mara"] as const) {
      const person = byId(id)
      const plan = planDay(person, people, places, WEDNESDAY)
      assert.equal(plan.kind, "ready")
      if (plan.kind !== "ready") {
        continue
      }
      assert.ok(plan.matches.length > 0, id)
      for (const match of plan.matches) {
        assertValidMatch(person, match, WEDNESDAY)
      }
    }

    const emil = planDay(byId("emil"), people, places, WEDNESDAY)
    assert.equal(emil.kind, "ready")
    if (emil.kind === "ready") {
      assert.ok(emil.matches.every((match) => match.place.id === "kantine"))
    }
  })

  it("ends Jonas's morning shift by 13:00", () => {
    const jonas = byId("jonas")
    const plan = planDay(jonas, people, places, WEDNESDAY)
    assert.equal(plan.kind, "ready")
    if (plan.kind !== "ready") {
      return
    }
    assert.ok(plan.matches.length > 0)
    for (const match of plan.matches) {
      assert.ok(match.slot.endMin <= 13 * 60)
      assertValidMatch(jonas, match, WEDNESDAY)
    }
  })
})

describe("hard rules across the week", () => {
  it("never suggests a match that breaks time, money, allergy, or place hours", () => {
    for (const weekday of WEEKDAYS) {
      for (const person of people) {
        const plan = planDay(person, people, places, weekday)
        if (plan.kind !== "ready") {
          assert.equal(freeWindows(person, weekday).length, 0)
          continue
        }
        for (const match of plan.matches) {
          assertValidMatch(person, match, weekday)
        }
      }
    }
  })
})
