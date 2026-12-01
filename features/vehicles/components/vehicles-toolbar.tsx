"use client";

import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function VehiclesToolbar({
  search,
  onSearchChange,
  type,
  onTypeChange,
  active,
  onActiveChange,
  onCreate,
  ownerFilter,
  onClearOwner,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  type: "all" | "automovil" | "motocicleta";
  onTypeChange: (v: "all" | "automovil" | "motocicleta") => void;
  active: "all" | "active" | "inactive";
  onActiveChange: (v: "all" | "active" | "inactive") => void;
  onCreate: () => void;
  ownerFilter: string | null;
  onClearOwner: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="grid flex-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar placa, marca o modelo…"
            className="pl-8"
            aria-label="Buscar vehículos"
          />
        </div>
        <Select value={type} onValueChange={(v) => onTypeChange(v as "all" | "automovil" | "motocicleta")}>
          <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="automovil">Automóvil</SelectItem>
            <SelectItem value="motocicleta">Motocicleta</SelectItem>
          </SelectContent>
        </Select>
        <Select value={active} onValueChange={(v) => onActiveChange(v as "all" | "active" | "inactive")}>
          <SelectTrigger><SelectValue placeholder="Estado" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Activos</SelectItem>
            <SelectItem value="inactive">Inactivos</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        {ownerFilter ? (
          <Button type="button" variant="outline" onClick={onClearOwner}>
            Quitar filtro propietario
          </Button>
        ) : null}
        <Button onClick={onCreate}><Plus aria-hidden />Registrar vehículo</Button>
      </div>
    </div>
  );
}
