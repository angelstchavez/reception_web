"use client";

import { Download, FileDown, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { downloadCsv } from "../lib/export-csv";
import type { DateRange } from "../types";

export function ExportMenu({
  filename,
  fullCsv,
  range,
  disabled,
}: {
  filename: string;
  fullCsv: string;
  range: DateRange;
  disabled?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" disabled={disabled} />}
      >
        <Download aria-hidden />
        Exportar
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() =>
              downloadCsv(`${filename}_${range.from}_${range.to}.csv`, fullCsv)
            }
          >
            <FileDown aria-hidden />
            CSV completo
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => window.print()}>
            <Printer aria-hidden />
            Imprimir / PDF
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
