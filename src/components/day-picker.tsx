import { Button } from "@/components/ui/button.tsx"
import type { OfficeDay } from "@/domain/time.ts"
import type { Weekday } from "@/domain/types.ts"

type DayPickerProps = {
  days: OfficeDay[]
  selected: Weekday
  onSelect: (weekday: Weekday) => void
}

export function DayPicker({ days, selected, onSelect }: DayPickerProps) {
  return (
    <div role="group" aria-label="Day" className="flex flex-wrap gap-1">
      {days.map((day) => (
        <Button
          key={day.weekday}
          type="button"
          size="sm"
          variant={day.weekday === selected ? "default" : "outline"}
          aria-pressed={day.weekday === selected}
          aria-label={day.isToday ? `${day.label}, today` : day.label}
          onClick={() => onSelect(day.weekday)}
        >
          {day.shortLabel}
          {day.isToday ? (
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-current"
            />
          ) : null}
        </Button>
      ))}
    </div>
  )
}
