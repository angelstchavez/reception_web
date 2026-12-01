import { Badge } from "@/components/ui/badge";
import { VEHICLE_RESULT_LABEL } from "../lib/labels";
import type { VehicleAccessResult } from "@/types";

export function VehicleResultBadge({ result }: { result: VehicleAccessResult }) {
  return (
    <Badge variant={result === "granted" ? "default" : "destructive"}>
      {VEHICLE_RESULT_LABEL[result]}
    </Badge>
  );
}
