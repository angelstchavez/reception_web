export const DENIAL_REASON_LABEL: Record<string, string> = {
  unknown_credential: "Credencial desconocida",
  already_consumed: "Credencial ya utilizada",
  expired_credential: "Credencial vencida",
  blocked: "Credencial bloqueada",
  revoked: "Credencial revocada",
  manual_block: "Bloqueo manual por un administrador",
  manual_revoke: "Revocación manual por un administrador",
  inactive_access_point: "Punto de acceso inactivo",
  wrong_access_point_type: "Tipo de punto de acceso incorrecto",
  orphaned_credential: "Credencial sin titular",
};

export function describeReason(reason: string | null | undefined): string {
  if (!reason) return "";
  if (reason.startsWith("unknown_access_point:"))
    return "Punto de acceso desconocido";
  return DENIAL_REASON_LABEL[reason] ?? reason;
}
