import { Construction } from "lucide-react";

import { EmptyState } from "@/components/data/empty-state";
import { PageHeader } from "@/components/layout/page-header";

export function ModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-4">
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={<Construction className="size-6 text-muted-foreground" />}
        title="Módulo en construcción"
        description="Esta sección está registrada en navegación y permisos; la implementación funcional se irá completando por fases."
      />
    </div>
  );
}