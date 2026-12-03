import { useState } from "react"
import { format, isValid, parse } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { cn } from "cn"

import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

const ISO_DATE_FORMAT = "yyyy-MM-dd"

const parseIsoDate = (value?: string | null): Date | undefined => {
  if (!value) {
    return undefined
  }
  const parsed = parse(value, ISO_DATE_FORMAT, new Date())
  return isValid(parsed) ? parsed : undefined
}

const formatDisplayDate = (date: Date, locale?: string): string =>
  new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date)

type DatePickerProps = {
  value?: string | null
  onChange: (value: string | null) => void
  disabled?: boolean
  placeholder?: string
  clearLabel?: string
  ariaLabel?: string
  locale?: string
  align?: "start" | "center" | "end"
  className?: string
}

export function DatePicker({
  value,
  onChange,
  disabled = false,
  placeholder = "Pick a date",
  clearLabel = "Clear",
  ariaLabel,
  locale,
  align = "end",
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const selectedDate = parseIsoDate(value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <button
            type="button"
            aria-label={ariaLabel}
            className={cn(
              "inline-flex items-center justify-between gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
              !selectedDate && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <span className="truncate">
          {selectedDate ? formatDisplayDate(selectedDate, locale) : placeholder}
        </span>
        <CalendarIcon className="size-3 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align={align} className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selectedDate}
          defaultMonth={selectedDate}
          className="p-2 [--cell-size:--spacing(6.5)] [&_nav_svg]:size-3.5"
          classNames={{
            month: "flex w-full flex-col gap-2",
            week: "mt-1 flex w-full",
            caption_label: "select-none text-xs font-medium",
            weekday:
              "flex-1 rounded-(--cell-radius) text-[11px] font-normal text-muted-foreground select-none",
            day_button: "text-xs",
          }}
          onSelect={(date) => {
            onChange(date ? format(date, ISO_DATE_FORMAT) : null)
            setOpen(false)
          }}
        />
        {selectedDate && (
          <div className="flex justify-end border-t border-border px-2 py-1">
            <button
              type="button"
              onClick={() => {
                onChange(null)
                setOpen(false)
              }}
              className="rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
            >
              {clearLabel}
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
