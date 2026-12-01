"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function VehicleEventsToolbar({
  search,
  onSearchChange,
  result,
  onResultChange,
  method,
  onMethodChange,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  result: "all" | "granted" | "denied";
  onResultChange: (v: "all" | "granted" | "denied") => void;
  method: "all" | "credential_and_plate" | "anpr" | "manual_visual_check";
  onMethodChange: (v: "all" | "credential_and_plate" | "anpr" | "manual_visual_check") => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <Input value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Buscar placa…" aria-label="Buscar por placa" />
      <Select value={result} onValueChange={(v) => onResultChange(v as typeof result)}>
        <SelectTrigger><SelectValue placeholder="Resultado" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los resultados</SelectItem>
          <SelectItem value="granted">Concedido</SelectItem>
          <SelectItem value="denied">Denegado</SelectItem>
        </SelectContent>
      </Select>
      <Select value={method} onValueChange={(v) => onMethodChange(v as typeof method)}>
        <SelectTrigger><SelectValue placeholder="Método" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los métodos</SelectItem>
          <SelectItem value="credential_and_plate">Credencial + placa</SelectItem>
          <SelectItem value="anpr">ANPR</SelectItem>
          <SelectItem value="manual_visual_check">Verificación manual</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
