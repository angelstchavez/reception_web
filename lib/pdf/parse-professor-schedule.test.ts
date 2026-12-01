import { describe, expect, it } from "vitest";
import { parseProfessorScheduleText } from "./parse-professor-schedule";

describe("parseProfessorScheduleText", () => {
  it("extracts the teacher name and subject groups from the schedule text", () => {
    const text = `Horario Docente Nombre Número de Documento Programa Ana Milena Pumarejo Solano 49.789.231 Ciencias Básicas e Industrial Código Materia Grupo Modalidad AI700 INGENIERIA ECONOMICA 01-CAMPUS Presencial SS556 LEGISLACION DE SISTEMAS 01-VIRTUAL Virtual MA210 CALCULO DIFERENCIAL 05-CAMPUS Presencial`;

    expect(parseProfessorScheduleText(text)).toEqual({
      full_name: "Ana Milena Pumarejo Solano",
      subjects: [
        { subject_code: "AI700", subject_name: "INGENIERIA ECONOMICA", group_code: "01" },
        { subject_code: "SS556", subject_name: "LEGISLACION DE SISTEMAS", group_code: "01" },
        { subject_code: "MA210", subject_name: "CALCULO DIFERENCIAL", group_code: "05" },
      ],
    });
  });

  it("rejects a document without academic subjects", () => {
    expect(() => parseProfessorScheduleText("Nombre Número de Documento Programa Ana Pérez 12.345.678"))
      .toThrow("No se encontraron materias");
  });
});
