import { useMemo, useState } from "react"

import { DayPlanView } from "@/components/day-plan.tsx"
import { DayPicker } from "@/components/day-picker.tsx"
import { PersonList } from "@/components/person-list.tsx"
import { planDay } from "@/domain/match.ts"
import { people, places } from "@/domain/office.ts"
import { berlinWorkWeek } from "@/domain/time.ts"
import type { Weekday } from "@/domain/types.ts"

export function App() {
  const week = useMemo(() => berlinWorkWeek(), [])
  const [weekday, setWeekday] = useState<Weekday>(
    () => week.find((day) => day.isToday)?.weekday ?? 1
  )
  const [selectedId, setSelectedId] = useState("lena")
  const [query, setQuery] = useState("")
  const day = week.find((candidate) => candidate.weekday === weekday)
  const selected = people.find((person) => person.id === selectedId) ?? people[0]
  const plan = useMemo(() => {
    if (!selected) {
      return null
    }
    return planDay(selected, people, places, weekday)
  }, [selected, weekday])

  return (
    <div className="flex min-h-svh flex-col bg-background lg:h-svh">
      <header className="shrink-0 border-b px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Lunch break organizer
            </p>
            <h1 className="text-lg font-medium tracking-tight">Mittag</h1>
          </div>
          <DayPicker days={week} selected={weekday} onSelect={setWeekday} />
        </div>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Pick yourself and a day. Allergies, meetings, remote days, budget, and opening hours decide the
          match. Diet only changes the ranking.
        </p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:grid-rows-1">
        <aside className="h-[42svh] min-h-0 overflow-hidden border-b lg:h-full lg:border-r lg:border-b-0">
          <PersonList
            weekday={weekday}
            selectedId={selectedId}
            query={query}
            onQueryChange={setQuery}
            onSelect={setSelectedId}
          />
        </aside>
        <main className="min-h-0 lg:h-full lg:overflow-hidden">
          {selected && plan && day ? (
            <DayPlanView
              person={selected}
              plan={plan}
              day={day}
            />
          ) : null}
        </main>
      </div>
    </div>
  )
}

export default App
