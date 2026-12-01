"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatDateTime } from "@/lib/format/date";
import type { AccessEventRead, AccessPointRead, UserRead } from "@/types";

import { describeReason } from "../lib/event-labels";
import { EventTypeBadge } from "./event-type-badge";

type Directory = {
  users: Map<string, UserRead>;
  accessPoints: Map<string, AccessPointRead>;
};

function shortHash(hash: string | null | undefined): string {
  if (!hash) return "—";
  return `${hash.slice(0, 8)}…${hash.slice(-4)}`;
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-1">
      <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
      <dl className="rounded-lg border bg-card px-3">{children}</dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-2 border-b py-2.5 last:border-b-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="col-span-2 wrap-break-word text-sm">{value || "—"}</dd>
    </div>
  );
}

export function EventDetailSheet({
  event,
  directory,
  onOpenChange,
}: {
  event: AccessEventRead | null;
  directory?: Directory;
  onOpenChange: (open: boolean) => void;
}) {
  const evt = event;
  const user = evt?.user_id ? directory?.users.get(evt.user_id) : undefined;
  const ap = evt?.access_point_id
    ? directory?.accessPoints.get(evt.access_point_id)
    : undefined;
  const recordedBy = evt
    ? directory?.users.get(evt.recorded_by_user_id)
    : undefined;

  return (
    <Sheet open={!!evt} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Detalle del evento</SheetTitle>
          <SheetDescription>
            {evt ? formatDateTime(evt.recorded_at) : ""}
          </SheetDescription>
        </SheetHeader>

        {evt ? (
          <div className="space-y-5 px-4 pb-6">
            <Group title="Evento">
              <Row
                label="Tipo"
                value={<EventTypeBadge type={evt.event_type} />}
              />
              <Row label="Motivo" value={describeReason(evt.reason)} />
            </Group>

            <Group title="Persona y punto">
              <Row
                label="Persona"
                value={
                  user
                    ? `${user.full_name ?? user.email}${user.institutional_id ? ` · ${user.institutional_id}` : ""}`
                    : evt.user_id
                      ? evt.user_id.slice(0, 8)
                      : "Credencial desconocida"
                }
              />
              <Row
                label="Punto de acceso"
                value={
                  ap?.name ??
                  (evt.access_point_id
                    ? evt.access_point_id.slice(0, 8)
                    : "Sin punto asignado")
                }
              />
              <Row
                label="Registrado por"
                value={
                  recordedBy
                    ? (recordedBy.full_name ?? recordedBy.email)
                    : evt.recorded_by_user_id.slice(0, 8)
                }
              />
            </Group>

            <Group title="Técnico">
              <Row label="Credencial" value={evt.card_credential_id ?? "—"} />
              <Row
                label="Hash intentado"
                value={
                  <code className="text-xs">
                    {shortHash(evt.attempted_credential_hash)}
                  </code>
                }
              />
              <Row
                label="ID del evento"
                value={<code className="text-xs">{evt.id}</code>}
              />
            </Group>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
