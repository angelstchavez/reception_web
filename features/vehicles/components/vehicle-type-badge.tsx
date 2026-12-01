import { Badge } from "@/components/ui/badge";
import { VEHICLE_TYPE_LABEL } from "@/lib/format/enums";
import type { VehicleType } from "@/types";

export function VehicleTypeBadge({ type }: { type: VehicleType }) {
  return <Badge variant="secondary">{VEHICLE_TYPE_LABEL[type]}</Badge>;
}
