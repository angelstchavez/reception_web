
"use client";

import { useRef, useState } from "react";
import { FileUp, Plus, Trash2 } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, getErrorMessage } from "@/lib/api/errors";
import {
  parseProfessorSchedule,
  type ParsedAcademicSubject,
} from "@/lib/pdf/parse-professor-schedule";

import { professorsService } from "../services/professors.service";
import type { AcademicRegistrationPayload } from "../types";

interface ProfessorRegistrationFormProps {
  onRegistered: () => Promise<unknown>;
}

export function ProfessorRegistrationForm({
  onRegistered,
}: ProfessorRegistrationFormProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [subjects, setSubjects] = useState<ParsedAcademicSubject[]>([]);

  const [isParsing, setIsParsing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function resetForm() {
    setFileName("");
    setFullName("");
    setEmail("");
    setPassword("");
    setSubjects([]);

    setIsDragging(false);
    setError("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  }

  async function handleFile(file?: File) {
    if (!file) return;

    setError("");
    setSuccess("");

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Selecciona un archivo PDF.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("El archivo supera el límite de 10 MB.");
      return;
    }

    setIsParsing(true);

    try {
      const parsed = await parseProfessorSchedule(file);

      setFileName(file.name);
      setFullName(parsed.full_name);
      setSubjects(parsed.subjects);
    } catch (cause) {
      setFileName("");
      setFullName("");
      setSubjects([]);

      setError(
        getErrorMessage(
          cause,
          "No fue posible leer el horario.",
        ),
      );
    } finally {
      setIsParsing(false);
    }
  }

  function updateSubject(
    index: number,
    patch: Partial<ParsedAcademicSubject>,
  ) {
    setSubjects((current) =>
      current.map((subject, i) =>
        i === index ? { ...subject, ...patch } : subject,
      ),
    );
  }

  function validateForm(): boolean {
    if (!fullName.trim() || !email.trim() || !password) {
      setError(
        "Completa el nombre, el correo institucional y la contraseña.",
      );
      return false;
    }

    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      setError(
        "La contraseña debe tener al menos 8 caracteres, una letra y un número.",
      );
      return false;
    }

    if (!email.trim().toLowerCase().endsWith("@unicesar.edu.co")) {
      setError(
        "Ingresa un correo institucional terminado en @unicesar.edu.co.",
      );
      return false;
    }

    if (
      subjects.length === 0 ||
      subjects.some(
        (subject) =>
          !subject.subject_code.trim() ||
          !subject.subject_name.trim() ||
          !subject.group_code.trim(),
      )
    ) {
      setError(
        "Revisa que todas las materias tengan código, nombre y grupo.",
      );
      return false;
    }

    return true;
  }

  async function submit() {
    setError("");
    setSuccess("");

    if (!validateForm()) return;

    const payload: AcademicRegistrationPayload = {
      email: email.trim().toLowerCase(),
      password,
      full_name: fullName.trim(),
      role: "professor",
      subjects: subjects.map((subject) => ({
        subject_code: subject.subject_code.trim().toUpperCase(),
        subject_name: subject.subject_name.trim(),
        group_code: subject.group_code.trim().toUpperCase(),
      })),
    };

    setIsSubmitting(true);

    try {
      const created = await professorsService.register(payload);

      // El registro fue exitoso: limpiar completamente el formulario.
      resetForm();

      setSuccess(
        `Se registró correctamente a ${
          created.full_name ?? created.email
        }.`,
      );

      // Actualizar el listado sin afectar el resultado del registro.
      try {
        await onRegistered();
      } catch {
        setError(
          "El profesor fue registrado correctamente, pero no fue posible actualizar el listado. Recarga la página.",
        );
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setError(
          "Ese correo institucional ya se encuentra registrado.",
        );
      } else {
        setError(
          getErrorMessage(
            cause,
            "No fue posible registrar al profesor.",
          ),
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registrar profesor desde horario</CardTitle>
        <CardDescription>
          Sube el PDF, revisa los datos extraídos y completa las
          credenciales de acceso. El archivo se procesa en el navegador
          y no se envía a la API.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* PDF drag and drop */}
        <div
          className={`rounded-lg border border-dashed p-4 transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border"
          }`}
          onDragEnter={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setIsDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            event.stopPropagation();
            event.dataTransfer.dropEffect = "copy";
            setIsDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            event.stopPropagation();

            if (
              !event.currentTarget.contains(
                event.relatedTarget as Node | null,
              )
            ) {
              setIsDragging(false);
            }
          }}
          onDrop={(event) => {
            event.preventDefault();
            event.stopPropagation();

            setIsDragging(false);

            void handleFile(event.dataTransfer.files?.[0]);
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            id="professor-schedule-pdf"
            onChange={(event) => {
              void handleFile(event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <FileUp className="size-5" />
              </div>

              <div>
                <p className="text-sm font-medium">
                  {isDragging
                    ? "Suelta el PDF para cargarlo"
                    : "Arrastra tu horario académico aquí"}
                </p>

                <p className="text-xs text-muted-foreground">
                  También puedes seleccionarlo desde tu equipo ·
                  Máximo 10 MB · PDF con texto seleccionable
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => fileRef.current?.click()}
              disabled={isParsing || isSubmitting}
            >
              {isParsing ? <Spinner /> : <FileUp />}
              Seleccionar PDF
            </Button>
          </div>

          {fileName && (
            <p className="mt-3 truncate text-xs text-muted-foreground">
              Archivo leído: {fileName}
            </p>
          )}
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTitle>No se pudo continuar</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert>
            <AlertTitle>Registro completado</AlertTitle>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {subjects.length > 0 && (
          <>
            {/* Professor information */}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="professor-name">
                  Nombre completo
                </FieldLabel>
                <Input
                  id="professor-name"
                  value={fullName}
                  onChange={(event) =>
                    setFullName(event.target.value)
                  }
                  disabled={isSubmitting}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="professor-email">
                  Correo institucional
                </FieldLabel>
                <Input
                  id="professor-email"
                  type="email"
                  autoComplete="email"
                  placeholder="nombre@unicesar.edu.co"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  disabled={isSubmitting}
                />
              </Field>

              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="professor-password">
                  Contraseña inicial
                </FieldLabel>
                <Input
                  id="professor-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  disabled={isSubmitting}
                />
                <p className="text-xs text-muted-foreground">
                  Mínimo 8 caracteres, incluyendo letras y números.
                </p>
              </Field>
            </div>

            {/* Subjects */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">
                    Materias y grupos detectados
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Confirma y corrige los datos antes de registrar.
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() =>
                    setSubjects((current) => [
                      ...current,
                      {
                        subject_code: "",
                        subject_name: "",
                        group_code: "",
                      },
                    ])
                  }
                >
                  <Plus />
                  Agregar
                </Button>
              </div>

              <div className="space-y-2">
                {subjects.map((subject, index) => (
                  <div
                    key={`${index}-${subject.subject_code}`}
                    className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[0.8fr_1.7fr_0.6fr_auto]"
                  >
                    <Field>
                      <FieldLabel>Código</FieldLabel>
                      <Input
                        value={subject.subject_code}
                        onChange={(event) =>
                          updateSubject(index, {
                            subject_code: event.target.value,
                          })
                        }
                        disabled={isSubmitting}
                      />
                    </Field>

                    <Field>
                      <FieldLabel>Materia</FieldLabel>
                      <Input
                        value={subject.subject_name}
                        onChange={(event) =>
                          updateSubject(index, {
                            subject_name: event.target.value,
                          })
                        }
                        disabled={isSubmitting}
                      />
                    </Field>

                    <Field>
                      <FieldLabel>Grupo</FieldLabel>
                      <Input
                        value={subject.group_code}
                        onChange={(event) =>
                          updateSubject(index, {
                            group_code: event.target.value,
                          })
                        }
                        disabled={isSubmitting}
                      />
                    </Field>

                    <div className="flex items-end">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Eliminar materia ${index + 1}`}
                        disabled={isSubmitting}
                        onClick={() =>
                          setSubjects((current) =>
                            current.filter((_, i) => i !== index),
                          )
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end">
              <Button
                type="button"
                onClick={() => void submit()}
                disabled={isSubmitting || isParsing}
              >
                {isSubmitting && <Spinner />}
                {isSubmitting
                  ? "Registrando..."
                  : "Registrar profesor"}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
