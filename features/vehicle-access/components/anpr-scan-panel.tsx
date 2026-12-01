"use client";

import { useState } from "react";
import { Camera, CheckCircle2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage } from "@/lib/api/errors";
import type { VehicleAccessEventRead } from "@/types";

import { useAnprScan } from "../hooks/use-anpr-scan";
import { getAnprErrorMessage } from "../lib/anpr-errors";
import { directionLabel } from "../lib/labels";

export function AnprScanPanel() {
  const [accessPointId, setAccessPointId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<VehicleAccessEventRead | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scan = useAnprScan();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!accessPointId.trim()) { setError("Ingresa el ID del punto de acceso vehicular."); return; }
    if (!file) { setError("Selecciona una imagen."); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Usa JPG, PNG o WebP."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Usa JPG, PNG o WebP de hasta 5 MB."); return; }
    try {
      const event = await scan.trigger({ file, accessPointId: accessPointId.trim() });
      setResult(event);
    } catch (err) {
      setError(getAnprErrorMessage(err));
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={onSubmit} className="space-y-4 rounded-xl border p-4">
        <div className="space-y-1">
          <h3 className="font-medium">Lectura de placa (ANPR)</h3>
          <p className="text-sm text-muted-foreground">
            Envía una imagen y el sistema concede o deniega automáticamente. Para guardias, ingresa el ID del punto vehicular si no hay selector disponible.
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="anpr-ap">ID punto de acceso vehicular</FieldLabel>
          <Input id="anpr-ap" value={accessPointId} onChange={(e) => setAccessPointId(e.target.value)} placeholder="UUID del punto de acceso" />
        </Field>
        <Field>
          <FieldLabel htmlFor="anpr-file">Imagen de placa</FieldLabel>
          <Input id="anpr-file" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </Field>
        {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
        <Button type="submit" disabled={scan.isMutating}>
          {scan.isMutating ? <Spinner /> : <Camera aria-hidden />}
          Procesar lectura
        </Button>
      </form>

      <div className="rounded-xl border p-4" aria-live="assertive">
        {!result ? (
          <p className="text-sm text-muted-foreground">El resultado aparecerá aquí.</p>
        ) : (
          <div className="space-y-3">
            <div className={`flex items-center gap-2 text-lg font-semibold ${result.result === "granted" ? "text-emerald-600" : "text-destructive"}`}>
              {result.result === "granted" ? <CheckCircle2 aria-hidden /> : <XCircle aria-hidden />}
              {result.result === "granted" ? "ACCESO CONCEDIDO" : "ACCESO DENEGADO"}
            </div>
            <dl className="grid gap-2 text-sm">
              <div><dt className="text-muted-foreground">Placa</dt><dd className="font-mono">{result.plate ?? "—"}</dd></div>
              <div><dt className="text-muted-foreground">Dirección</dt><dd>{directionLabel(result.direction)}</dd></div>
              <div><dt className="text-muted-foreground">Motivo</dt><dd>{result.reason ?? "—"}</dd></div>
            </dl>
            <Button variant="outline" onClick={() => { setResult(null); setFile(null); }}>Nueva lectura</Button>
          </div>
        )}
      </div>
    </div>
  );
}
