"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";

import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { ErrorState } from "@/components/data/error-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { formatDateTime } from "@/lib/format/date";
import { CREDENTIAL_STATUS_LABEL } from "@/lib/format/enums";
import type { UserRead } from "@/types";

import { useCredentialAction, useUserCredential } from "../hooks/use-credentials";

type Pending = "block" | "revoke" | null;

/**
 * Credencial NFC vigente de un usuario con las acciones administrativas RF-04.
 * Bloquear es reversible (el titular recibe una nueva al reingresar en la app); revocar es
 * permanente, por eso exige escribir REVOCAR. Ambas piden confirmación.
 */
export function CredentialDialog({
  user,
  onOpenChange,
}: {
  user: UserRead | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { mutate } = useSWRConfig();
  const { data, error, isLoading, mutate: reload } = useUserCredential(user?.id ?? null);
  const action = useCredentialAction(user?.id ?? "");
  const [pending, setPending] = useState<Pending>(null);

  const name = user?.full_name ?? user?.email ?? "";
  const actionable = data && (data.status === "active" || data.status === "used_for_entry");

  async function runAction() {
    if (!data || !pending) return;
    await action.trigger({ id: data.id, action: pending });
    toast.add({
      title: pending === "block" ? "Credencial bloqueada" : "Credencial revocada",
      description: `La credencial de ${name} ya no puede usarse.`,
      type: "success",
    });
    await reload();
    await mutate((key) => Array.isArray(key) && key[0] === "events", undefined, { revalidate: true });
  }

  return (
    <>
      <Dialog open={user !== null} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Credencial NFC</DialogTitle>
            <DialogDescription>{name}</DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : error ? (
            <ErrorState error={error} onRetry={() => reload()} />
          ) : !data ? (
            <p className="text-sm text-muted-foreground">
              Este usuario no tiene una credencial vigente (nunca se le emitió una, o ya está
              consumida, bloqueada o revocada).
            </p>
          ) : (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Estado</dt>
              <dd>{CREDENTIAL_STATUS_LABEL[data.status]}</dd>
              <dt className="text-muted-foreground">Vence</dt>
              <dd>{formatDateTime(data.expires_at)}</dd>
              <dt className="text-muted-foreground">Emitida</dt>
              <dd>{formatDateTime(data.created_at)}</dd>
              {data.entered_at ? (
                <>
                  <dt className="text-muted-foreground">Entrada</dt>
                  <dd>{formatDateTime(data.entered_at)}</dd>
                </>
              ) : null}
            </dl>
          )}

          {actionable ? (
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setPending("block")}>
                Bloquear
              </Button>
              <Button variant="destructive" onClick={() => setPending("revoke")}>
                Revocar
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={pending === "block"}
        onOpenChange={(open) => !open && setPending(null)}
        title="Bloquear credencial"
        description={`${name} no podrá usar su credencial para entrar ni salir hasta que reingrese en la app y se le emita una nueva. Se registra un evento de acceso con tu usuario.`}
        confirmLabel="Bloquear"
        destructive
        onConfirm={runAction}
      />
      <ConfirmDialog
        open={pending === "revoke"}
        onOpenChange={(open) => !open && setPending(null)}
        title="Revocar credencial"
        description={`La revocación es permanente: la credencial de ${name} deja de funcionar de inmediato, incluso si está a mitad de un recorrido. Se registra un evento de acceso con tu usuario.`}
        confirmLabel="Revocar"
        destructive
        requireText="REVOCAR"
        onConfirm={runAction}
      />
    </>
  );
}
