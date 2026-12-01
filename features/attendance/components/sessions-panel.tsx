"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { useGroups } from "@/features/groups/hooks/use-groups";
import { formatDateTime } from "@/lib/format/date";
import { DAY_OF_WEEK_LABEL } from "@/lib/format/enums";
import type { ClassSessionRead } from "@/types";

import { useBlockSessions, useCloseSession, useGroupBlocks, useOpenSession } from "../hooks/use-attendance";

/**
 * Sesiones de clase desde el panel de administración: elegir grupo y bloque horario, ver sus
 * sesiones, abrir la de hoy o cerrar una abierta. Abrir y cerrar actúan en nombre del docente
 * titular, por eso piden confirmación y quedan registradas con el usuario administrador.
 */
export function SessionsPanel() {
  const [groupId, setGroupId] = useState<string | null>(null);
  const [blockId, setBlockId] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [closing, setClosing] = useState<ClassSessionRead | null>(null);

  const groups = useGroups({ limit: 200, offset: 0 });
  const blocks = useGroupBlocks(groupId);
  const sessions = useBlockSessions(blockId);
  const open = useOpenSession();
  const close = useCloseSession();

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <span className="text-sm font-medium">Grupo</span>
          <Select
            value={groupId ?? ""}
            onValueChange={(v) => {
              setGroupId(v || null);
              setBlockId(null);
            }}
          >
            <SelectTrigger><SelectValue placeholder="Selecciona un grupo" /></SelectTrigger>
            <SelectContent>
              {(groups.data ?? []).map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.section_label} · {g.id.slice(0, 8)}{g.is_active ? "" : " (inactivo)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <span className="text-sm font-medium">Bloque horario</span>
          <Select value={blockId ?? ""} onValueChange={(v) => setBlockId(v || null)} disabled={!groupId}>
            <SelectTrigger><SelectValue placeholder={groupId ? "Selecciona un bloque" : "Elige primero un grupo"} /></SelectTrigger>
            <SelectContent>
              {(blocks.data ?? []).map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {DAY_OF_WEEK_LABEL[b.day_of_week]} {b.start_time.slice(0, 5)}-{b.end_time.slice(0, 5)}{b.is_active ? "" : " (inactivo)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!blockId ? (
        <EmptyState title="Elige un bloque" description="Selecciona un grupo y un bloque horario para ver sus sesiones." />
      ) : sessions.isLoading && !sessions.data ? (
        <TableSkeleton rows={4} columns={4} />
      ) : sessions.error ? (
        <ErrorState error={sessions.error} onRetry={() => sessions.mutate()} />
      ) : (
        <>
          <div className="flex justify-end">
            <Button onClick={() => setOpening(true)}>Abrir sesión de hoy</Button>
          </div>
          {!sessions.data?.length ? (
            <EmptyState title="Sin sesiones" description="Este bloque aún no tiene sesiones de asistencia." />
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr>
                    <th className="px-3 py-2 font-medium">Fecha</th>
                    <th className="px-3 py-2 font-medium">Abierta</th>
                    <th className="px-3 py-2 font-medium">Estado</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {sessions.data.map((s) => (
                    <tr key={s.id} className="border-t">
                      <td className="px-3 py-2">{s.occurred_on}</td>
                      <td className="px-3 py-2">{formatDateTime(s.opened_at)}</td>
                      <td className="px-3 py-2">
                        {s.closed_at ? <Badge variant="secondary">Cerrada {formatDateTime(s.closed_at)}</Badge> : <Badge>Abierta</Badge>}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {!s.closed_at ? <Button size="sm" variant="outline" onClick={() => setClosing(s)}>Cerrar</Button> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={opening}
        onOpenChange={setOpening}
        title="Abrir sesión de hoy"
        description="Vas a abrir la sesión de asistencia de hoy para este bloque en nombre del docente titular. Solo es posible dentro del período activo y el día del bloque; la acción queda registrada con tu usuario."
        confirmLabel="Abrir sesión"
        onConfirm={async () => {
          if (!blockId) return;
          await open.trigger(blockId);
          toast.add({ title: "Sesión abierta", type: "success" });
        }}
      />
      <ConfirmDialog
        open={closing !== null}
        onOpenChange={(o) => !o && setClosing(null)}
        title="Cerrar sesión de clase"
        description="Al cerrar la sesión se detectan las alertas de discrepancia de asistencia y ya no se podrá reabrir. La acción queda registrada con tu usuario."
        confirmLabel="Cerrar sesión"
        destructive
        onConfirm={async () => {
          if (!closing) return;
          await close.trigger(closing.id);
          toast.add({ title: "Sesión cerrada", type: "success" });
        }}
      />
    </div>
  );
}
