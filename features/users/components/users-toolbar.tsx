"use client";

import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_LABEL, ROLE_ORDER } from "@/lib/constants/roles";
import type { Role } from "@/types";

export function UsersToolbar({
  roleFilter,
  onRoleFilterChange,
  search,
  onSearchChange,
  onCreate,
}: {
  roleFilter: Role | "all";
  onRoleFilterChange: (role: Role | "all") => void;
  search: string;
  onSearchChange: (v: string) => void;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar en esta página…"
            className="pl-8"
            aria-label="Buscar usuarios"
          />
        </div>
        <Select
          value={roleFilter}
          onValueChange={(v) => onRoleFilterChange(v as Role | "all")}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Todos los roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los roles</SelectItem>
            {ROLE_ORDER.map((r) => (
              <SelectItem key={r} value={r}>
                {ROLE_LABEL[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button onClick={onCreate}>
        <Plus aria-hidden />
        Nuevo usuario
      </Button>
    </div>
  );
}
