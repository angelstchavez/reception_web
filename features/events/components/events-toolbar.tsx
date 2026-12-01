"use client";

import { Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EventType } from "@/types";
import { EVENT_TYPE_META } from "../lib/event-labels";

const TYPE_OPTIONS: ReadonlyArray<{ value: EventType | "all"; label: string }> =
  [
    { value: "all", label: "Todos los tipos" },
    { value: "entry", label: EVENT_TYPE_META.entry.label },
    { value: "exit", label: EVENT_TYPE_META.exit.label },
    {
      value: "invalid_credential",
      label: EVENT_TYPE_META.invalid_credential.label,
    },
    {
      value: "credential_blocked",
      label: EVENT_TYPE_META.credential_blocked.label,
    },
    { value: "access_denied", label: EVENT_TYPE_META.access_denied.label },
  ];

export function EventsToolbar({
  typeFilter,
  onTypeFilterChange,
  search,
  onSearchChange,
  userChipLabel,
  onClearUser,
  resultsCount,
}: {
  typeFilter: EventType | "all";
  onTypeFilterChange: (v: EventType | "all") => void;
  search: string;
  onSearchChange: (v: string) => void;
  userChipLabel?: string;
  onClearUser?: () => void;
  /** Eventos visibles tras el filtro local vs. cargados en la página. */
  resultsCount?: { shown: number; total: number };
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar en esta página…"
            className="px-8"
            aria-label="Buscar eventos"
          />
          {search ? (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="absolute right-1 top-1/2 size-6 -translate-y-1/2"
              onClick={() => onSearchChange("")}
              aria-label="Limpiar búsqueda"
            >
              <X className="size-3.5" aria-hidden />
            </Button>
          ) : null}
        </div>

        <Select
          items={TYPE_OPTIONS}
          value={typeFilter}
          onValueChange={(v) =>
            onTypeFilterChange((v ?? "all") as EventType | "all")
          }
        >
          <SelectTrigger
            className="w-full sm:w-56"
            aria-label="Filtrar por tipo"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TYPE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {userChipLabel ? (
          <Badge
            variant="secondary"
            className="h-8 gap-1.5 self-start pr-1 sm:self-auto"
          >
            Usuario: {userChipLabel}
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-5 rounded-full"
              onClick={onClearUser}
              aria-label="Quitar filtro de usuario"
            >
              <X className="size-3" aria-hidden />
            </Button>
          </Badge>
        ) : null}
      </div>

      <p className="text-xs text-muted-foreground">
        {resultsCount
          ? `Mostrando ${resultsCount.shown} de ${resultsCount.total} eventos. `
          : ""}
        El tipo y la búsqueda filtran solo la página cargada; la API filtra por
        usuario.
      </p>
    </div>
  );
}
