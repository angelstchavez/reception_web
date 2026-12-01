"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PAGE_SIZES = [25, 50, 100, 200] as const;
const SIZE_ITEMS = PAGE_SIZES.map((s) => ({
  value: String(s),
  label: String(s),
}));

export function DataTablePagination({
  page,
  pageSize,
  hasNext,
  onPageChange,
  onPageSizeChange,
}: {
  page: number; // base 1
  pageSize: number;
  hasNext: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-1">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Página <span className="font-medium text-foreground">{page}</span>
      </p>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Filas por página</span>
        {/* Base UI: onValueChange puede entregar null; antes Number(null) = 0 */}
        <Select
          items={SIZE_ITEMS}
          value={String(pageSize)}
          onValueChange={(v) => {
            if (v) onPageSizeChange(Number(v));
          }}
        >
          <SelectTrigger className="h-8 w-20" aria-label="Filas por página">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SIZE_ITEMS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="icon"
          variant="outline"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft aria-hidden />
        </Button>
        <Button
          size="icon"
          variant="outline"
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNext}
          aria-label="Página siguiente"
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>
    </div>
  );
}
