"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format/date";
import type { UserRead } from "@/types";
import { EventTypeBadge } from "@/features/events/components/event-type-badge";
import { useEventDirectory } from "@/features/events/hooks/use-event-directory";
import { useRecentEvents } from "@/features/events/hooks/use-recent-events";

export function RecentEventsCard({ enabled = true }: { enabled?: boolean }) {
  const { data, isLoading } = useRecentEvents(10);
  const { data: directory } = useEventDirectory({ enabled });

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="space-y-1">
          <CardTitle className="text-base">Eventos recientes</CardTitle>
          <CardDescription>Los últimos 10 accesos registrados.</CardDescription>
        </div>
        {/* Base UI: Link como Button vía `render`; no es un <button> nativo */}
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/events" />}
        >
          Ver todos
          <ArrowRight aria-hidden />
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Sin eventos aún.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Hora</TableHead>
                <TableHead>Persona</TableHead>
                <TableHead>Evento</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((evt) => {
                const person: UserRead | undefined = evt.user_id
                  ? directory?.users.get(evt.user_id)
                  : undefined;
                return (
                  <TableRow key={evt.id}>
                    <TableCell className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                      {formatDateTime(evt.recorded_at)}
                    </TableCell>
                    <TableCell className="max-w-48 truncate text-sm font-medium">
                      {person?.full_name ??
                        (evt.user_id ? (
                          evt.user_id.slice(0, 8)
                        ) : (
                          <span className="font-normal text-muted-foreground">
                            Credencial desconocida
                          </span>
                        ))}
                    </TableCell>
                    <TableCell>
                      <EventTypeBadge type={evt.event_type} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
