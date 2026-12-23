import { useMemo, useState } from "react"

import { DayPlanView } from "@/components/day-plan.tsx"
import { PersonList } from "@/components/person-list.tsx"
import { planDay } from "@/domain/match.ts"
import { people, places } from "@/domain/office.ts"
import { berlinToday } from "@/domain/time.ts"

export function App() {
  const today = useMemo(() => berlinToday(), [])
  const [selectedId, setSelectedId] = useState("lena")
  const [query, setQuery] = useState("")
  const selected = people.find((person) => person.id === selectedId) ?? people[0]
  const plan = useMemo(() => {
    if (!selected) {
      return null
    }
    return planDay(selected, people, places, today.weekday)
  }, [selected, today.weekday])

  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="shrink-0 border-b px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Lunch break organizer
            </p>
            <h1 className="text-lg font-medium tracking-tight">Mittag</h1>
          </div>
          <p className="text-sm text-muted-foreground">{today.label} · Berlin</p>
        </div>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Pick yourself. Allergies, meetings, remote days, budget, and opening hours decide the
          match. Diet only changes the ranking.
        </p>
      </header>
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,42svh)_minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)] lg:grid-rows-1">
        <aside className="h-full min-h-0 overflow-hidden border-b lg:border-r lg:border-b-0">
          <PersonList
            weekday={today.weekday}
            selectedId={selectedId}
            query={query}
            onQueryChange={setQuery}
            onSelect={setSelectedId}
          />
        </aside>
        <main className="h-full min-h-0 overflow-hidden">
          {selected && plan ? (
            <DayPlanView
              person={selected}
              plan={plan}
              weekday={today.weekday}
              weekdayLabel={today.label}
            />
          ) : null}
        </main>
      </div>
    </div>
  )
}

export default App
