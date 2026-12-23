import { Badge } from "@/components/ui/badge.tsx"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.tsx"
import { ScrollArea } from "@/components/ui/scroll-area.tsx"
import { presenceOf } from "@/domain/match.ts"
import { formatClock, formatSpan, workDaysLabel } from "@/domain/time.ts"
import type { OfficeDay } from "@/domain/time.ts"
import type { DayPlan, Person, Place, Presence } from "@/domain/types.ts"

const PRESENCE_LABEL: Record<Presence, string> = {
  "in-office": "In office",
  remote: "Remote",
  off: "Off",
  blocked: "No break",
}

const ROLE_LABEL: Record<Person["role"], string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  "working-student": "Working student",
}

const KIND_LABEL: Record<Place["kind"], string> = {
  canteen: "Canteen",
  restaurant: "Restaurant",
  takeaway: "Takeaway",
}

type DayPlanViewProps = {
  person: Person
  plan: DayPlan
  day: OfficeDay
}

export function DayPlanView({ person, plan, day }: DayPlanViewProps) {
  const presence = presenceOf(person, day.weekday)
  const headline = headlineFor(person, plan, day.when)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b px-4 py-4 sm:px-6">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">{day.label}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-medium tracking-tight">{person.name}</h2>
          <Badge variant={presence === "in-office" ? "default" : "outline"}>
            {PRESENCE_LABEL[presence]}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {person.team} · {ROLE_LABEL[person.role]}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
          <Fact label="Days" value={workDaysLabel(person.workDays)} />
          <Fact label="Hours" value={`${formatClock(person.startMin)}–${formatClock(person.endMin)}`} />
          <Fact label="Break" value={`${person.breakMin} min`} />
          <Fact label="Budget" value={`€${person.budgetEur}`} />
          <Fact label="Diet" value={capitalize(person.diet)} />
          <Fact
            label="Allergies"
            value={person.allergies.length === 0 ? "None" : person.allergies.join(", ")}
          />
          <Fact
            label="Remote"
            value={person.remoteDays.length === 0 ? "Never" : workDaysLabel(person.remoteDays)}
          />
          <Fact label="Free for lunch" value={windowLabel(plan)} />
        </dl>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-3 px-4 py-4 sm:px-6">
          <p className="text-sm" aria-live="polite">
            {headline}
          </p>
          {plan.kind === "ready" && plan.matches.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {plan.matches.map((match) => (
                <li key={match.person.id}>
                  <Card size="sm">
                    <CardHeader>
                      <CardTitle>{match.person.name}</CardTitle>
                      <CardDescription>
                        {match.person.team} · {ROLE_LABEL[match.person.role]} · {capitalize(match.person.diet)}
                        {match.person.allergies.length > 0
                          ? ` · allergic to ${match.person.allergies.join(", ")}`
                          : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <dl className="grid gap-3 sm:grid-cols-3">
                        <Fact label="When" value={formatSpan(match.slot)} />
                        <Fact label="How long" value={`${match.durationMin} min`} />
                        <Fact
                          label="Where"
                          value={`${match.place.name} · €${match.place.priceEur}`}
                        />
                      </dl>
                      <p className="text-sm text-muted-foreground">
                        {KIND_LABEL[match.place.kind]} · {match.place.area} · open{" "}
                        {formatClock(match.place.startMin)}–{formatClock(match.place.endMin)} ·{" "}
                        {match.place.capacity} seats. {match.durationNote}
                        {match.place.kind === "takeaway" ? " Eaten together." : ""}
                        {match.dietNote ? ` ${match.dietNote}` : ""}
                      </p>
                    </CardContent>
                    <CardFooter className="text-xs text-muted-foreground">
                      Clears the hard rules: shared time, opening hours, both budgets, allergies, and two seats.
                    </CardFooter>
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No lunch match</CardTitle>
                <CardDescription>
                  {plan.kind === "ready" ? plan.emptyMessage : plan.message}
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

function capitalize(value: string): string {
  return value.slice(0, 1).toUpperCase() + value.slice(1)
}

function windowLabel(plan: DayPlan): string {
  if (plan.kind !== "ready") {
    return "Unavailable"
  }
  return plan.windows
    .map((window) => `${formatClock(window.startMin)}–${formatClock(window.endMin)}`)
    .join(", ")
}

function headlineFor(person: Person, plan: DayPlan, when: string): string {
  if (plan.kind === "off") {
    return `${person.name.split(" ")[0]} is out of the office ${when}. ${plan.message}`
  }
  if (plan.kind === "remote") {
    return plan.message
  }
  if (plan.kind === "no-window") {
    return plan.message
  }
  if (plan.matches.length === 0) {
    return plan.emptyMessage ?? `No lunch match ${when}.`
  }
  const count = plan.matches.length
  return `${count} ${count === 1 ? "person" : "people"} you can eat with ${when}. Best suggestion first.`
}
