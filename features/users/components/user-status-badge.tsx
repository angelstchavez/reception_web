import { Badge } from "@/components/ui/badge";
import { formatDay } from "@/lib/format/date";
import type { UserRead } from "@/types";

type Props = {
  user: Pick<UserRead, "is_active"> & {
    access_expires_at?: string | null;
  };
};

export function UserStatusBadge({ user }: Props) {
  if (!user.is_active) {
    return <Badge variant="destructive">Inactivo</Badge>;
  }

  if (user.access_expires_at) {
    const expires = new Date(user.access_expires_at);
    const now = new Date();
    if (expires.getTime() < now.getTime()) {
      return <Badge variant="destructive">Vencido</Badge>;
    }
    return (
      <Badge variant="secondary" title={`Vence el ${formatDay(expires)}`}>
        Activo · vence {formatDay(expires)}
      </Badge>
    );
  }

  return <Badge variant="default">Activo</Badge>;
}
