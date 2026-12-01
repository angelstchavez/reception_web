// features/auth/auth-provider.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import type { UserRead } from "@/types";
import { AuthProvider, useAuth } from "./auth-provider";
import { authService } from "./services/auth.service";

vi.mock("./services/auth.service", () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    me: vi.fn(),
    refresh: vi.fn(),
  },
}));

const mocked = vi.mocked(authService);

const adminUser = {
  id: "u-1",
  email: "admin@example.com",
  full_name: "Admin Uno",
  role: "admin",
} as unknown as UserRead;

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe("AuthProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("arranca en loading=true y llama a me()", async () => {
    mocked.me.mockResolvedValue(adminUser);
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(mocked.me).toHaveBeenCalledTimes(1);
    expect(result.current.user?.role).toBe("admin");
  });

  it("si me() falla, user queda en null y loading=false", async () => {
    mocked.me.mockRejectedValue(new Error("401"));
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeNull();
  });

  it("login() persiste el usuario devuelto por el servicio", async () => {
    mocked.me.mockResolvedValueOnce(adminUser); // mount
    mocked.login.mockResolvedValue(adminUser);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.login("admin@example.com", "secret123");
    });

    expect(mocked.login).toHaveBeenCalledWith("admin@example.com", "secret123");
    expect(result.current.user?.email).toBe("admin@example.com");
  });

  it("logout() limpia user aunque el backend falle", async () => {
    mocked.me.mockResolvedValueOnce(adminUser);
    mocked.logout.mockRejectedValue(new Error("boom"));

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.user).not.toBeNull());

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.user).toBeNull();
  });

  it("refresh() vuelve a pedir /me y actualiza el usuario", async () => {
    mocked.me.mockResolvedValueOnce(adminUser).mockResolvedValueOnce({
      ...adminUser,
      full_name: "Admin Renombrado",
    } as UserRead);

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.refresh();
    });

    expect(mocked.me).toHaveBeenCalledTimes(2);
    expect(result.current.user?.full_name).toBe("Admin Renombrado");
  });
});
