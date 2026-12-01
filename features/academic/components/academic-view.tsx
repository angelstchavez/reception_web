"use client";

import { BookOpen, Building2, CalendarRange, GraduationCap, School } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  useAcademicTerms, useClassrooms, useFaculties, usePrograms, useSaveClassroom, useSaveFaculty, useSaveProgram, useSaveSubject, useSaveTerm, useSubjects, useToggleClassroom, useToggleFaculty, useToggleProgram, useToggleSubject, useToggleTerm,
} from "../hooks/use-academic";
import { GenericCatalog } from "./generic-catalog";

type AnyItem = { id: string; is_active: boolean; [k: string]: unknown };

export function AcademicView() {
  const termsQ = useAcademicTerms({ limit: 200, offset: 0 });
  const facQ = useFaculties({ limit: 200, offset: 0 });
  const progQ = usePrograms({ limit: 200, offset: 0 });
  const subQ = useSubjects({ limit: 200, offset: 0 });
  const classQ = useClassrooms({ limit: 200, offset: 0 });

  const saveTerm = useSaveTerm(); const toggleTerm = useToggleTerm();
  const saveFac = useSaveFaculty(); const toggleFac = useToggleFaculty();
  const saveProg = useSaveProgram(); const toggleProg = useToggleProgram();
  const saveSub = useSaveSubject(); const toggleSub = useToggleSubject();
  const saveClass = useSaveClassroom(); const toggleClass = useToggleClassroom();

  return (
    <div className="space-y-4">
      <PageHeader title="Estructura académica" description="Administra periodos, facultades, programas, materias y salones." />
      <Tabs defaultValue="terms">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="terms">Periodos</TabsTrigger>
          <TabsTrigger value="faculties">Facultades</TabsTrigger>
          <TabsTrigger value="programs">Programas</TabsTrigger>
          <TabsTrigger value="subjects">Materias</TabsTrigger>
          <TabsTrigger value="classrooms">Salones</TabsTrigger>
        </TabsList>

        <TabsContent value="terms" className="pt-4">
          <GenericCatalog<AnyItem>
            title="Periodos académicos" description="Ciclos académicos (ej. 2026-1)." icon={<CalendarRange className="size-6 text-muted-foreground" />}
            data={termsQ.data as AnyItem[] | undefined} error={termsQ.error} isLoading={termsQ.isLoading} mutate={() => termsQ.mutate()}
            fields={[{ name: "name", label: "Nombre", required: true }, { name: "starts_at", label: "Inicio", type: "date", required: true }, { name: "ends_at", label: "Fin", type: "date", required: true }]}
            columns={[{ id: "name", header: "Nombre", cell: (r) => String(r.name ?? "—") }, { id: "starts", header: "Inicio", cell: (r) => String(r.starts_at ?? "—") }, { id: "ends", header: "Fin", cell: (r) => String(r.ends_at ?? "—") }]}
            onSave={(id, p) => saveTerm.trigger({ id, payload: p })} onToggle={(arg) => toggleTerm.trigger(arg)} saving={saveTerm.isMutating} _toggling={toggleTerm.isMutating}
            getDefaults={(i) => ({ name: i?.name ?? "", starts_at: i?.starts_at ?? "", ends_at: i?.ends_at ?? "" })}
            toPayload={(v) => ({ name: String(v.name).trim(), starts_at: String(v.starts_at), ends_at: String(v.ends_at) })}
          />
        </TabsContent>

        <TabsContent value="faculties" className="pt-4">
          <GenericCatalog<AnyItem>
            title="Facultades" description="Unidades académicas." icon={<Building2 className="size-6 text-muted-foreground" />}
            data={facQ.data as AnyItem[] | undefined} error={facQ.error} isLoading={facQ.isLoading} mutate={() => facQ.mutate()}
            fields={[{ name: "name", label: "Nombre", required: true }]}
            columns={[{ id: "name", header: "Nombre", cell: (r) => String(r.name ?? "—") }]}
            onSave={(id, p) => saveFac.trigger({ id, payload: p })} onToggle={(arg) => toggleFac.trigger(arg)} saving={saveFac.isMutating} _toggling={toggleFac.isMutating}
            getDefaults={(i) => ({ name: i?.name ?? "" })}
            toPayload={(v) => ({ name: String(v.name).trim() })}
          />
        </TabsContent>

        <TabsContent value="programs" className="pt-4">
          <GenericCatalog<AnyItem>
            title="Programas" description="Programas académicos por facultad." icon={<GraduationCap className="size-6 text-muted-foreground" />}
            data={progQ.data as AnyItem[] | undefined} error={progQ.error} isLoading={progQ.isLoading} mutate={() => progQ.mutate()}
            fields={[{ name: "name", label: "Nombre", required: true }, { name: "code", label: "Código", required: true }, { name: "faculty_id", label: "Faculty ID", required: true }]}
            columns={[{ id: "name", header: "Nombre", cell: (r) => String(r.name ?? "—") }, { id: "code", header: "Código", cell: (r) => String(r.code ?? "—") }, { id: "faculty", header: "Facultad", cell: (r) => String(r.faculty_id ?? "—").slice(0, 8) }]}
            onSave={(id, p) => saveProg.trigger({ id, payload: p })} onToggle={(arg) => toggleProg.trigger(arg)} saving={saveProg.isMutating} _toggling={toggleProg.isMutating}
            getDefaults={(i) => ({ name: i?.name ?? "", code: i?.code ?? "", faculty_id: i?.faculty_id ?? "" })}
            toPayload={(v) => ({ name: String(v.name).trim(), code: String(v.code).trim(), faculty_id: String(v.faculty_id).trim() })}
          />
        </TabsContent>

        <TabsContent value="subjects" className="pt-4">
          <GenericCatalog<AnyItem>
            title="Materias" description="Materias por programa." icon={<BookOpen className="size-6 text-muted-foreground" />}
            data={subQ.data as AnyItem[] | undefined} error={subQ.error} isLoading={subQ.isLoading} mutate={() => subQ.mutate()}
            fields={[{ name: "name", label: "Nombre", required: true }, { name: "code", label: "Código", required: true }, { name: "program_id", label: "Program ID", required: true }]}
            columns={[{ id: "name", header: "Nombre", cell: (r) => String(r.name ?? "—") }, { id: "code", header: "Código", cell: (r) => String(r.code ?? "—") }, { id: "program", header: "Programa", cell: (r) => String(r.program_id ?? "—").slice(0, 8) }]}
            onSave={(id, p) => saveSub.trigger({ id, payload: p })} onToggle={(arg) => toggleSub.trigger(arg)} saving={saveSub.isMutating} _toggling={toggleSub.isMutating}
            getDefaults={(i) => ({ name: i?.name ?? "", code: i?.code ?? "", program_id: i?.program_id ?? "" })}
            toPayload={(v) => ({ name: String(v.name).trim(), code: String(v.code).trim(), program_id: String(v.program_id).trim() })}
          />
        </TabsContent>

        <TabsContent value="classrooms" className="pt-4">
          <GenericCatalog<AnyItem>
            title="Salones" description="Aulas y espacios." icon={<School className="size-6 text-muted-foreground" />}
            data={classQ.data as AnyItem[] | undefined} error={classQ.error} isLoading={classQ.isLoading} mutate={() => classQ.mutate()}
            fields={[{ name: "name", label: "Nombre", required: true }, { name: "location", label: "Ubicación", required: true }, { name: "capacity", label: "Capacidad", type: "number" }]}
            columns={[{ id: "name", header: "Nombre", cell: (r) => String(r.name ?? "—") }, { id: "location", header: "Ubicación", cell: (r) => String(r.location ?? "—") }, { id: "capacity", header: "Capacidad", cell: (r) => String(r.capacity ?? "—") }]}
            onSave={(id, p) => saveClass.trigger({ id, payload: p })} onToggle={(arg) => toggleClass.trigger(arg)} saving={saveClass.isMutating} _toggling={toggleClass.isMutating}
            getDefaults={(i) => ({ name: i?.name ?? "", location: i?.location ?? "", capacity: i?.capacity ?? "" })}
            toPayload={(v) => ({ name: String(v.name).trim(), location: String(v.location).trim(), ...(v.capacity !== "" && v.capacity !== undefined ? { capacity: Number(v.capacity) } : {}) })}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
