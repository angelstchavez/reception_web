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
  function useSave(id?: string) {
    const { mutate } = useSWRConfig();
    return useSWRMutation(id ? [key, "update", id] : [key, "create"], async (_k: unknown, { arg }: { arg: unknown }) => {
      const res = id ? await service.update(id, arg) : await service.create(arg);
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
export function useSaveTerm(id?: string) { return terms.useSave(id); }
export function useToggleTerm() { return terms.useToggle(); }

export function useFaculties(params: Record<string, unknown> = {}) { return faculties.useList(params); }
export function useSaveFaculty(id?: string) { return faculties.useSave(id); }
export function useToggleFaculty() { return faculties.useToggle(); }

export function usePrograms(params: Record<string, unknown> = {}) { return programs.useList(params); }
export function useSaveProgram(id?: string) { return programs.useSave(id); }
export function useToggleProgram() { return programs.useToggle(); }

export function useSubjects(params: Record<string, unknown> = {}) { return subjects.useList(params); }
export function useSaveSubject(id?: string) { return subjects.useSave(id); }
export function useToggleSubject() { return subjects.useToggle(); }

export function useClassrooms(params: Record<string, unknown> = {}) { return classrooms.useList(params); }
export function useSaveClassroom(id?: string) { return classrooms.useSave(id); }
export function useToggleClassroom() { return classrooms.useToggle(); }
