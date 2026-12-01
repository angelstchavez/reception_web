"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/auth-provider";
import { ROLE_LABEL } from "@/lib/constants/roles";

export default function SinAccesoPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
            <ShieldAlert className="size-6 text-muted-foreground" aria-hidden />
          </div>
          <CardTitle>Tu rol no tiene acceso al panel</CardTitle>
          <CardDescription>
            El panel web es solo para personal autorizado. Si crees que es un
            error, contacta al administrador del sistema.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {user ? (
            <div className="rounded-md border bg-muted/40 p-3 text-sm">
              <p>
                <span className="text-muted-foreground">Sesión:</span>{" "}
                {user.full_name ?? user.email}
              </p>
              <p>
                <span className="text-muted-foreground">Rol:</span>{" "}
                {ROLE_LABEL[user.role] ?? user.role}
              </p>
            </div>
          ) : null}
          <Button className="w-full" onClick={handleLogout}>
            Cerrar sesión
          </Button>
          <Button variant="ghost" className="w-full">
            <Link href="/login">Volver al inicio de sesión</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
