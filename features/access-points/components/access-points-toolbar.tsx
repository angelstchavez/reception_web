"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AccessPointsToolbar({
  isActive,
  onIsActiveChange,
  pointType,
  onPointTypeChange,
  onCreate,
}: {
  isActive: "all" | "active" | "inactive";
  onIsActiveChange: (v: "all" | "active" | "inactive") => void;
  pointType: "all" | "peatonal" | "vehicular";
  onPointTypeChange: (v: "all" | "peatonal" | "vehicular") => void;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row">
        <Select value={isActive} onValueChange={(v) => onIsActiveChange(v as "all" | "active" | "inactive")}>
          <SelectTrigger className="sm:w-44"><SelectValue placeholder="Estado" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Activos</SelectItem>
            <SelectItem value="inactive">Inactivos</SelectItem>
          </SelectContent>
        </Select>
        <Select value={pointType} onValueChange={(v) => onPointTypeChange(v as "all" | "peatonal" | "vehicular")}>
          <SelectTrigger className="sm:w-44"><SelectValue placeholder="Tipo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="peatonal">Peatonal</SelectItem>
            <SelectItem value="vehicular">Vehicular</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button onClick={onCreate}><Plus aria-hidden />Nuevo punto de acceso</Button>
    </div>
  );
}