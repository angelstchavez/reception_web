import {
  Ban,
  Lock,
  LogIn,
  LogOut,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { EventType } from "@/types";
import { EVENT_TYPE_META } from "../lib/event-labels";

const ICON: Record<string, LucideIcon> = {
  LogIn,
  LogOut,
  ShieldAlert,
  Lock,
  Ban,
};

const TONE: Partial<Record<EventType, string>> = {
  entry:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  exit: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  invalid_credential:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  credential_blocked:
    "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-400",
  access_denied: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function EventTypeBadge({
  type,
  className,
}: {
  type: EventType;
  className?: string;
}) {
  const meta = EVENT_TYPE_META[type] ?? {
    label: type,
    variant: "outline" as const,
    icon: "ShieldAlert" as const,
  };
  const Icon = ICON[meta.icon] ?? ShieldAlert;
  const tone = TONE[type];

  return (
    <Badge
      variant={tone ? "outline" : meta.variant}
      className={cn("shrink-0 gap-1.5 whitespace-nowrap", tone, className)}
    >
      <Icon className="size-3.5" aria-hidden />
      {meta.label}
    </Badge>
  );
}
