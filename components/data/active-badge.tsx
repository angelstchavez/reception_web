import { Badge } from "@/components/ui/badge";

export function ActiveBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <Badge variant="default">Activo</Badge>
  ) : (
    <Badge variant="secondary">Inactivo</Badge>
  );
}