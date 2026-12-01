/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Mail,
  Users,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";

import { professorsService } from "../services/professors.service";
import { bleAttendanceService } from "@/features/ble-attendance/services/ble-attendance.service";
import type { BleAttendanceListDetail } from "@/types";

type ProfessorDetailSheetProps = {
  professorId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function ProfessorDetailSheet({
  professorId,
  open,
  onOpenChange,
}: ProfessorDetailSheetProps) {
  const [selectedListId, setSelectedListId] = useState<string | null>(null);

  const {
    data: professor,
    error,
    isLoading,
    mutate,
  } = useSWR(
    open && professorId ? ["professor-admin-detail", professorId] : null,
    () => professorsService.getAdminDetail(professorId!),
    { revalidateOnFocus: false },
  );

  const {
    data: attendanceDetail,
    error: attendanceError,
    isLoading: isAttendanceLoading,
    mutate: mutateAttendance,
  } = useSWR<BleAttendanceListDetail>(
    open && selectedListId
      ? ["professor-attendance-list", selectedListId]
      : null,
    () => bleAttendanceService.get(selectedListId!),
    { revalidateOnFocus: false },
  );

  useEffect(() => {
    setSelectedListId(null);
  }, [professorId]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setSelectedListId(null);
    }

    onOpenChange(nextOpen);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:max-w-2xl"
      >
        <SheetHeader className="pr-8">
          <SheetTitle>Detalle del profesor</SheetTitle>
          <SheetDescription>
            Información académica y listas de asistencia registradas.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {isLoading ? (
            <div className="flex min-h-48 items-center justify-center">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <ErrorState error={error} onRetry={() => mutate()} />
          ) : professor ? (
            <>
              {/* Información general */}
              <section className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <GraduationCap className="size-6 text-primary" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-semibold">
                      {professor.full_name}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="size-4 shrink-0" />
                      <span className="truncate">{professor.email}</span>
                    </div>
                  </div>

                  <Badge variant="secondary">Profesor</Badge>
                </div>
              </section>

              <Separator />

              {/* Asignaturas */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="size-4 text-muted-foreground" />
                  <h3 className="font-semibold">Asignaturas asignadas</h3>
                  <Badge variant="outline">{professor.subjects.length}</Badge>
                </div>

                {professor.subjects.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                    Este profesor no tiene asignaturas registradas.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {professor.subjects.map((subject) => (
                      <div
                        key={subject.subject_code}
                        className="rounded-lg border p-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-medium">
                              {subject.subject_name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {subject.subject_code}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {subject.groups.map((group) => (
                              <Badge key={group} variant="secondary">
                                Grupo {group}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <Separator />

              {/* Listas de asistencia */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <CalendarDays className="size-4 text-muted-foreground" />
                  <h3 className="font-semibold">Listas de asistencia</h3>
                  <Badge variant="outline">
                    {professor.attendance_lists.length}
                  </Badge>
                </div>

                {professor.attendance_lists.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                    Este profesor todavía no ha creado listas de asistencia.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {professor.attendance_lists.map((list) => {
                      const isSelected = selectedListId === list.id;

                      return (
                        <button
                          key={list.id}
                          type="button"
                          onClick={() =>
                            setSelectedListId(isSelected ? null : list.id)
                          }
                          className={[
                            "w-full rounded-lg border p-3 text-left transition-colors",
                            "hover:bg-muted/50",
                            isSelected
                              ? "border-primary bg-muted/50"
                              : "border-border",
                          ].join(" ")}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <p className="truncate font-medium">
                                {list.name}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {list.subject_name} · Grupo {list.group_code}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(list.created_at)}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-col items-end gap-2">
                              <Badge
                                variant={list.is_open ? "default" : "secondary"}
                              >
                                {list.is_open ? "Abierta" : "Cerrada"}
                              </Badge>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Users className="size-3.5" />
                                {list.total_attended}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Detalle de la lista seleccionada */}
              {selectedListId && (
                <>
                  <Separator />

                  <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-semibold">
                          Estudiantes registrados
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Registros de la lista seleccionada.
                        </p>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedListId(null)}
                      >
                        Cerrar detalle
                      </Button>
                    </div>

                    {isAttendanceLoading ? (
                      <div className="flex min-h-28 items-center justify-center">
                        <Loader2 className="size-5 animate-spin text-muted-foreground" />
                      </div>
                    ) : attendanceError ? (
                      <ErrorState
                        error={attendanceError}
                        onRetry={() => mutateAttendance()}
                      />
                    ) : attendanceDetail ? (
                      attendanceDetail.records.length === 0 ? (
                        <EmptyState
                          icon={
                            <Users className="size-6 text-muted-foreground" />
                          }
                          title="Sin estudiantes registrados"
                          description="Esta lista todavía no tiene registros de asistencia."
                        />
                      ) : (
                        <div className="overflow-hidden rounded-lg border">
                          <div className="flex items-center justify-between bg-muted/40 px-3 py-2">
                            <span className="text-sm font-medium">
                              {attendanceDetail.records.length} estudiantes
                            </span>
                            <Badge
                              variant={
                                attendanceDetail.is_open
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {attendanceDetail.is_open ? "Abierta" : "Cerrada"}
                            </Badge>
                          </div>

                          <div className="divide-y">
                            {attendanceDetail.records.map((record) => (
                              <div
                                key={record.id}
                                className="flex items-start gap-3 p-3"
                              >
                                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                                  <CheckCircle2 className="size-4 text-muted-foreground" />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-medium">
                                    {record.full_name}
                                  </p>
                                  <p className="truncate text-xs text-muted-foreground">
                                    {record.email}
                                  </p>
                                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                    <Clock className="size-3" />
                                    {formatDate(record.registered_at)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    ) : null}
                  </section>
                </>
              )}
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
