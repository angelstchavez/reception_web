"use client";

import useSWR from "swr";
import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import {
  academicTermsService, classroomsService, facultiesService, programsService, subjectsService,
} from "../services/academic.service";

type Service<T> = {
  list: (p?: Record<string, unknown>) => Promise<T[]>;
  create: (p: unknown) => Promise<T>;
  update: (id: string, p: unknown) => Promise<T>;
  activate: (id: string) => Promise<T>;
  deactivate: (id: string) => Promise<T>;
};

function makeHooks<T>(key: string, service: Service<T>) {
  function useList(params: Record<string, unknown> = {}) {
    return useSWR([key, params], () => service.list(params), { keepPreviousData: true, revalidateOnFocus: false });
  }
  // El id viaja en el argumento (no al construir el hook): el mismo formulario crea cuando no hay
  // id y actualiza cuando se edita una fila.
  function useSave() {
    const { mutate } = useSWRConfig();
    return useSWRMutation([key, "save"], async (_k: unknown, { arg }: { arg: { id?: string; payload: unknown } }) => {
      const res = arg.id ? await service.update(arg.id, arg.payload) : await service.create(arg.payload);
      await mutate((k) => Array.isArray(k) && k[0] === key, undefined, { revalidate: true });
      return res;
    });
  }
  function useToggle() {
    const { mutate } = useSWRConfig();
    return useSWRMutation([key, "toggle"], async (_k, { arg }: { arg: { id: string; active: boolean } }) => {
      const res = arg.active ? await service.activate(arg.id) : await service.deactivate(arg.id);
      await mutate((k) => Array.isArray(k) && k[0] === key, undefined, { revalidate: true });
      return res;
    });
  }
  return { useList, useSave, useToggle };
}

export const terms = makeHooks("academic-terms", academicTermsService as unknown as Service<unknown>);
export const faculties = makeHooks("faculties", facultiesService as unknown as Service<unknown>);
export const programs = makeHooks("programs", programsService as unknown as Service<unknown>);
export const subjects = makeHooks("subjects", subjectsService as unknown as Service<unknown>);
export const classrooms = makeHooks("classrooms", classroomsService as unknown as Service<unknown>);

export function useAcademicTerms(params: Record<string, unknown> = {}) { return terms.useList(params); }
export function useSaveTerm() { return terms.useSave(); }
export function useToggleTerm() { return terms.useToggle(); }

export function useFaculties(params: Record<string, unknown> = {}) { return faculties.useList(params); }
export function useSaveFaculty() { return faculties.useSave(); }
export function useToggleFaculty() { return faculties.useToggle(); }

export function usePrograms(params: Record<string, unknown> = {}) { return programs.useList(params); }
export function useSaveProgram() { return programs.useSave(); }
export function useToggleProgram() { return programs.useToggle(); }

export function useSubjects(params: Record<string, unknown> = {}) { return subjects.useList(params); }
export function useSaveSubject() { return subjects.useSave(); }
export function useToggleSubject() { return subjects.useToggle(); }

export function useClassrooms(params: Record<string, unknown> = {}) { return classrooms.useList(params); }
export function useSaveClassroom() { return classrooms.useSave(); }
export function useToggleClassroom() { return classrooms.useToggle(); }
