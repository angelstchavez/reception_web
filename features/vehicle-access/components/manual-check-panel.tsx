"use client";

import { useState } from "react";
import { CheckCircle2, Search, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, getErrorMessage } from "@/lib/api/errors";
import { normalizePlate } from "@/features/vehicles/lib/plate";
import type { VehicleAccessEventRead, VehicleManualCheckDetail } from "@/types";

import { useConfirmManualCheck, useManualLookup } from "../hooks/use-manual-check";
import { directionLabel } from "../lib/labels";

function isAuthorized(d: VehicleManualCheckDetail) {
  if (!d.vehicle_is_active || !d.owner_is_active) return false;
  if (!d.owner_access_expires_at) return true;
  const t = new Date(d.owner_access_expires_at).getTime();
  return !Number.isNaN(t) && t >= Date.now();
}

export function ManualCheckPanel() {
  const [plate, setPlate] = useState("");
  const [accessPointId, setAccessPointId] = useState("");
  const [detail, setDetail] = useState<VehicleManualCheckDetail | null>(null);
  const [result, setResult] = useState<VehicleAccessEventRead | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const lookup = useManualLookup();
  const confirm = useConfirmManualCheck();

  async function onLookup(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setResult(null); setDetail(null);
    const p = normalizePlate(plate);
    if (!p) { setError("Ingresa una placa."); return; }
    try {
      setDetail(await lookup.trigger(p));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setError("No existe un vehículo con esa placa.");
      else if (err instanceof ApiError && err.status === 422) setError("Este flujo es solo para motocicletas. Usa la lectura de placa.");
      else setError(getErrorMessage(err));
    }
  }

  async function onConfirm(approved: boolean) {
    if (!detail) return;
    if (!accessPointId.trim()) { setError("Ingresa el ID del punto de acceso vehicular."); return; }
    setError(null);
    try {
      const event = await confirm.trigger({
        plate: detail.plate,
        access_point_id: accessPointId.trim(),
        approved,
        reason: !approved && rejectReason.trim() ? rejectReason.trim().slice(0, 255) : null,
      });
      setResult(event);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4 rounded-xl border p-4">
      <div className="space-y-1">
        <h3 className="font-medium">Verificación manual (motocicletas)</h3>
        <p className="text-sm text-muted-foreground">Busca la placa, verifica identidad visualmente y aprueba o rechaza.</p>
      </div>

      <form onSubmit={onLookup} className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <Field>
          <FieldLabel htmlFor="manual-plate">Placa</FieldLabel>
          <Input id="manual-plate" value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="ABC123" />
        </Field>
        <div className="self-end">
          <Button type="submit" disabled={lookup.isMutating}>{lookup.isMutating ? <Spinner /> : <Search aria-hidden />}Buscar</Button>
        </div>
      </form>

      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}

      {detail && !result ? (
        <div className="space-y-4 rounded-lg border p-4">
          <div className={`rounded-md px-3 py-2 text-sm font-medium ${isAuthorized(detail) ? "bg-emerald-500/10 text-emerald-700" : "bg-destructive/10 text-destructive"}`}>
            {isAuthorized(detail) ? "Autorización sugerida: CONCEDER" : "Autorización sugerida: RECHAZAR"}
          </div>
          <div className="grid gap-4 md:grid-cols-2 text-sm">
            <div className="space-y-1">
              <p className="font-medium">Propietario</p>
              <p>{detail.owner_full_name}</p>
              <p className="text-muted-foreground">Documento: {detail.owner_institutional_id ?? "—"}</p>
              <p className="text-muted-foreground">Cuenta activa: {detail.owner_is_active ? "Sí" : "No"}</p>
              <p className="text-muted-foreground">Credencial: {detail.credential_status ?? "—"}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium">Vehículo</p>
              <p className="font-mono">{detail.plate}</p>
              <p className="text-muted-foreground">{detail.brand} {detail.model} · {detail.color}</p>
              <p className="text-muted-foreground">Vehículo activo: {detail.vehicle_is_active ? "Sí" : "No"}</p>
            </div>
          </div>

          <Field>
            <FieldLabel htmlFor="manual-ap">ID punto de acceso vehicular</FieldLabel>
            <Input id="manual-ap" value={accessPointId} onChange={(e) => setAccessPointId(e.target.value)} placeholder="UUID del punto de acceso" />
          </Field>
          <Field>
            <FieldLabel htmlFor="manual-reason">Motivo de rechazo (opcional)</FieldLabel>
            <Textarea id="manual-reason" value={rejectReason} onChange={(e) => setRejectReason(e.target.value.slice(0, 255))} maxLength={255} />
            <p className="text-xs text-muted-foreground">{rejectReason.length}/255</p>
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => onConfirm(true)} disabled={confirm.isMutating}>{confirm.isMutating ? <Spinner /> : <CheckCircle2 aria-hidden />}Aprobar acceso</Button>
            <Button variant="destructive" onClick={() => onConfirm(false)} disabled={confirm.isMutating}>{confirm.isMutating ? <Spinner /> : <XCircle aria-hidden />}Rechazar acceso</Button>
          </div>
        </div>
      ) : null}

      {result ? (
        <div className="space-y-3 rounded-lg border p-4" aria-live="polite">
          <p className={`text-lg font-semibold ${result.result === "granted" ? "text-emerald-600" : "text-destructive"}`}>
            {result.result === "granted" ? "ACCESO CONCEDIDO" : "ACCESO DENEGADO"}
          </p>
          <p className="text-sm text-muted-foreground">Placa {result.plate ?? "—"} · {directionLabel(result.direction)}</p>
          {result.reason ? <p className="text-sm">{result.reason}</p> : null}
          <Button variant="outline" onClick={() => { setDetail(null); setResult(null); setRejectReason(""); }}>Nueva verificación</Button>
        </div>
      ) : null}
    </div>
  );
}
