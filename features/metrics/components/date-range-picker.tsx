"use client";

import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import type { DateRange as RDPRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { formatDay } from "@/lib/format/date";

import { presetToRange } from "../lib/range";
import type { DateRange, RangePreset } from "../types";

const PRESETS: ReadonlyArray<{ key: RangePreset; label: string }> = [
  { key: "today", label: "Hoy" },
  { key: "7d", label: "Últimos 7 días" },
  { key: "30d", label: "Últimos 30 días" },
  { key: "month", label: "Este mes" },
];

function toDate(yyyyMmDd: string): Date {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function fromDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function DateRangePicker({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (range: DateRange, preset: RangePreset | "custom") => void;
}) {
  const [open, setOpen] = useState(false);

  const selected: RDPRange | undefined =
    value.from && value.to
      ? { from: toDate(value.from), to: toDate(value.to) }
      : undefined;

  function isPresetActive(preset: RangePreset) {
    const r = presetToRange(preset);
    return r.from === value.from && r.to === value.to;
  }

  function applyPreset(preset: RangePreset) {
    onChange(presetToRange(preset), preset);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            className="justify-start gap-2 font-normal tabular-nums"
          />
        }
      >
        <CalendarIcon className="size-4 text-muted-foreground" aria-hidden />
        <span>
          {formatDay(value.from)} – {formatDay(value.to)}
        </span>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0" align="end">
        <div className="flex flex-col sm:flex-row">
          <div className="flex flex-row flex-wrap gap-1 border-b p-3 sm:w-44 sm:flex-col sm:flex-nowrap sm:border-b-0 sm:border-r">
            <p className="hidden px-2 pb-1 text-xs font-medium text-muted-foreground sm:block">
              Atajos
            </p>
            {PRESETS.map((p) => (
              <Button
                key={p.key}
                variant={isPresetActive(p.key) ? "secondary" : "ghost"}
                size="sm"
                className="justify-start"
                onClick={() => applyPreset(p.key)}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <Calendar
            mode="range"
            selected={selected}
            onSelect={(range) => {
              if (!range?.from) return;
              onChange(
                {
                  from: fromDate(range.from),
                  to: range.to ? fromDate(range.to) : fromDate(range.from),
                },
                "custom",
              );
            }}
            numberOfMonths={2}
            disabled={{ after: new Date() }}
          />
        </div>
        <Separator />
        <div className="flex justify-end gap-2 p-2">
          <Button size="sm" onClick={() => setOpen(false)}>
            Listo
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
