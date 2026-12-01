import type { EventType } from "@/types";

type IconName = "LogIn" | "LogOut" | "ShieldAlert" | "Lock" | "Ban";
type Variant = "default" | "secondary" | "outline" | "destructive";

type EventTypeMeta = { label: string; variant: Variant; icon: IconName };

export const EVENT_TYPE_META: Record<EventType, EventTypeMeta> = {
  entry: { label: "Entrada", variant: "default", icon: "LogIn" },
  exit: { label: "Salida", variant: "secondary", icon: "LogOut" },
  invalid_credential: {
    label: "Credencial inválida",
    variant: "outline",
    icon: "ShieldAlert",
  },
  credential_blocked: {
    label: "Credencial bloqueada",
    variant: "outline",
    icon: "Lock",
  },
  access_denied: {
    label: "Acceso denegado",
    variant: "destructive",
    icon: "Ban",
  },
};

export {
  DENIAL_REASON_LABEL,
  describeReason,
} from "@/lib/labels/denial-reasons";
