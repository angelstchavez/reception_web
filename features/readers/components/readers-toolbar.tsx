"use client";

import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { READER_OPERATION_OPTIONS, READER_STATUS_OPTIONS } from "../lib/labels";

export function ReadersToolbar({
  search,
  onSearchChange,
  isActive,
  onIsActiveChange,
  operation,
  onOperationChange,
  status,
  onStatusChange,
  onCreate,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  isActive: "all" | "active" | "inactive";
  onIsActiveChange: (v: "all" | "active" | "inactive") => void;
  operation: "all" | string;
  onOperationChange: (v: string) => void;
  status: "all" | string;
  onStatusChange: (v: string) => void;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="grid flex-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Buscar identificador o ubicación…" className="pl-8" aria-label="Buscar lectores" />
        </div>
        <Select value={isActive} onValueChange={(v) => onIsActiveChange(v as "all" | "active" | "inactive")}>
          <SelectTrigger><SelectValue placeholder="Activo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Activos</SelectItem>
            <SelectItem value="inactive">Inactivos</SelectItem>
          </SelectContent>
        </Select>
        <Select value={operation} onValueChange={(v) => v && onOperationChange(v)}>
          <SelectTrigger><SelectValue placeholder="Operación" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las operaciones</SelectItem>
            {READER_OPERATION_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(v) => v && onStatusChange(v)}>
          <SelectTrigger><SelectValue placeholder="Estado operativo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {READER_STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <Button onClick={onCreate}><Plus aria-hidden />Registrar lector</Button>
    </div>
  );
}