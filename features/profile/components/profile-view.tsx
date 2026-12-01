"use client";

import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-provider";
import { apiClient } from "@/lib/api/client";
import { getErrorMessage } from "@/lib/api/errors";
import { ROLE_LABEL } from "@/lib/constants/roles";
import type { UploadResponse } from "@/types";

import { useUpdateMyPhoto } from "../hooks/use-update-my-photo";

export function ProfileView() {
  const { user } = useAuth();
  const updatePhoto = useUpdateMyPhoto();
  const [uploading, setUploading] = useState(false);

  if (!user) return null;

  async function onPhotoChange(file: File | null) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.add({ title: "Formato inválido", description: "Usa JPG, PNG o WEBP.", type: "error" }); return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.add({ title: "Archivo muy grande", description: "Máximo 5 MB.", type: "error" }); return;
    }
    const fd = new FormData();
    fd.append("file", file);
    try {
      setUploading(true);
      const upload = await apiClient.upload<UploadResponse>("/uploads", fd);
      await updatePhoto.trigger({ photo_key: upload.key });
      toast.add({ title: "Foto actualizada", type: "success" });
    } catch (err) {
      toast.add({ title: "No se pudo actualizar la foto", description: getErrorMessage(err), type: "error" });
    } finally { setUploading(false); }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Mi perfil" description="Consulta tus datos y actualiza tu foto." />
      <Card>
        <CardHeader><CardTitle>Información</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div><span className="text-muted-foreground">Nombre:</span> {user.full_name ?? "—"}</div>
          <div><span className="text-muted-foreground">Correo:</span> {user.email}</div>
          <div><span className="text-muted-foreground">Rol:</span> {ROLE_LABEL[user.role]}</div>
          <div><span className="text-muted-foreground">ID institucional:</span> {user.institutional_id ?? "—"}</div>
          <div className="space-y-2 pt-2">
            <label className="font-medium" htmlFor="profile-photo">Actualizar foto</label>
            <Input id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => onPhotoChange(e.target.files?.[0] ?? null)} disabled={uploading || updatePhoto.isMutating} />
            {(uploading || updatePhoto.isMutating) ? <div className="flex items-center gap-2 text-muted-foreground"><Spinner />Actualizando…</div> : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
