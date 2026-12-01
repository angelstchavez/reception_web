import type { Role } from "@/types";

export type UserListParams = {
  role?: Role;
  limit: number;
  offset: number;
};

export type UsersFilterState = {
  page: number;
  size: number;
  role?: Role;
};
