import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { berlinWorkWeek } from "../src/domain/time.ts"

function labels(iso: string): string[] {
  return berlinWorkWeek(new Date(iso)).map((day) => day.shortLabel)
}

describe("berlin work week", () => {
  it("shows the current week and marks today", () => {
    const week = berlinWorkWeek(new Date("2026-12-23T10:00:00Z"))
    assert.deepEqual(
      week.map((day) => day.shortLabel),
      ["Mon 21", "Tue 22", "Wed 23", "Thu 24", "Fri 25"]
    )
    assert.deepEqual(
      week.filter((day) => day.isToday).map((day) => day.weekday),
      [3]
    )
    // Some ICU versions put a comma after the weekday.
    assert.match(week[2]?.label ?? "", /^Wednesday,? 23 December 2026$/)
    assert.equal(week[2]?.when, "today")
    assert.equal(week[3]?.when, "on Thursday")
  })

  it("shows the coming week on Saturday and Sunday, with no day as today", () => {
    const next = ["Mon 28", "Tue 29", "Wed 30", "Thu 31", "Fri 1"]
    for (const iso of ["2026-12-26T10:00:00Z", "2026-12-27T10:00:00Z"]) {
      assert.deepEqual(labels(iso), next)
      assert.ok(berlinWorkWeek(new Date(iso)).every((day) => !day.isToday))
    }
  })

  it("uses the Berlin date, not the UTC date", () => {
    // 23:30 UTC on Sunday is already Monday in Berlin.
    const week = berlinWorkWeek(new Date("2026-12-27T23:30:00Z"))
    assert.equal(week[0]?.shortLabel, "Mon 28")
    assert.equal(week[0]?.isToday, true)
  })

  it("does not skip a day when the clocks change", () => {
    assert.deepEqual(labels("2026-03-28T12:00:00Z"), [
      "Mon 30",
      "Tue 31",
      "Wed 1",
      "Thu 2",
      "Fri 3",
    ])
  })
})
