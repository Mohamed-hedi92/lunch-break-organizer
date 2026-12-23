import { useEffect, type KeyboardEvent } from "react"

import { Badge } from "@/components/ui/badge.tsx"
import { Button } from "@/components/ui/button.tsx"
import { Input } from "@/components/ui/input.tsx"
import { ScrollArea } from "@/components/ui/scroll-area.tsx"
import { presenceOf } from "@/domain/match.ts"
import { demoCases, people } from "@/domain/office.ts"
import type { Person, Presence, Weekday } from "@/domain/types.ts"

const PRESENCE_LABEL: Record<Presence, string> = {
  "in-office": "In office",
  remote: "Remote",
  off: "Off today",
  blocked: "No break",
}

type PersonListProps = {
  weekday: Weekday
  selectedId: string
  query: string
  onQueryChange: (query: string) => void
  onSelect: (id: string) => void
}

export function PersonList({
  weekday,
  selectedId,
  query,
  onQueryChange,
  onSelect,
}: PersonListProps) {
  useEffect(() => {
    document.getElementById(`person-${selectedId}`)?.scrollIntoView({ block: "nearest" })
  }, [selectedId])

  const needle = query.trim().toLowerCase()
  const visible =
    needle.length === 0
      ? people
      : people.filter((person) => person.name.toLowerCase().includes(needle))

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Enter") {
      return
    }
    event.preventDefault()
    if (visible.length === 0) {
      return
    }
    if (event.key === "Enter") {
      const first = visible[0]
      if (first) {
        onSelect(first.id)
      }
      return
    }
    const current = visible.findIndex((person) => person.id === selectedId)
    const step = event.key === "ArrowDown" ? 1 : -1
    const nextIndex = current === -1 ? 0 : (current + step + visible.length) % visible.length
    const next = visible[nextIndex]
    if (next) {
      onSelect(next.id)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-col gap-3 p-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-medium">People</h2>
          <p className="text-xs text-muted-foreground">{people.length} in the company</p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="sr-only">Find yourself</span>
          <Input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={onSearchKeyDown}
            placeholder="Find yourself"
            aria-label="Find yourself"
            autoComplete="off"
          />
        </label>
        <div className="flex flex-wrap gap-1" aria-label="Example people">
          {demoCases.map((demoCase) => (
            <Button
              key={demoCase.id}
              type="button"
              size="xs"
              variant={demoCase.id === selectedId ? "default" : "outline"}
              onClick={() => onSelect(demoCase.id)}
            >
              {people.find((person) => person.id === demoCase.id)?.name.split(" ")[0]} · {demoCase.label}
            </Button>
          ))}
        </div>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div
          role="listbox"
          aria-label="Employees"
          className="flex flex-col gap-0.5 px-2 pb-3"
        >
          {visible.length === 0 ? (
            <p className="px-2 py-6 text-sm text-muted-foreground">No one with that name.</p>
          ) : (
            visible.map((person) => (
              <PersonRow
                key={person.id}
                person={person}
                weekday={weekday}
                selected={person.id === selectedId}
                onSelect={onSelect}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

function PersonRow({
  person,
  weekday,
  selected,
  onSelect,
}: {
  person: Person
  weekday: Weekday
  selected: boolean
  onSelect: (id: string) => void
}) {
  const presence = presenceOf(person, weekday)
  return (
    <button
      id={`person-${person.id}`}
      type="button"
      role="option"
      aria-selected={selected}
      onClick={() => onSelect(person.id)}
      className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left [content-visibility:auto] [contain-intrinsic-size:auto_3.25rem] ${
        selected ? "bg-primary text-primary-foreground" : "hover:bg-muted"
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{person.name}</span>
        <span className={`block truncate text-xs ${selected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
          {person.team}
        </span>
      </span>
      <Badge variant={selected ? "secondary" : presence === "in-office" ? "default" : "outline"}>
        {PRESENCE_LABEL[presence]}
      </Badge>
    </button>
  )
}
