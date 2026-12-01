import { Badge } from "@/components/ui/badge";
import { ROLE_LABEL } from "@/lib/constants/roles";
import type { Role } from "@/types";

const VARIANT: Record<Role, "default" | "secondary" | "outline"> = {
  admin: "default",
  coordinador: "default",
  guard: "secondary",
  professor: "outline",
  student: "outline",
  visitor: "outline",
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <Badge variant={VARIANT[role] ?? "outline"}>
      {ROLE_LABEL[role] ?? role}
    </Badge>
  );
}
