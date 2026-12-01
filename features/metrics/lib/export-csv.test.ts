// features/metrics/lib/export-csv.test.ts
import { describe, it, expect } from "vitest";
import type { AccessMetrics } from "@/types";
import { metricsToCsv } from "./export-csv";

const baseMetrics = {
  people_currently_inside: 5,
  average_stay_minutes: 42,
  denied_access_count: 3,
  busiest_hour: { hour: 8 },
  entries_by_hour: [
    { hour: 8, count: 10 },
    { hour: 17, count: 4 },
  ],
  exits_by_hour: [{ hour: 8, count: 2 }],
  entries_by_day: [
    { day: "2026-11-02", count: 4 },
    { day: "2026-11-01", count: 10 },
  ],
  distribution_by_role: [
    { role: "student", count: 3 },
    { role: "admin", count: 2 },
  ],
  access_by_point: [
    { access_point_id: "a", access_point_name: "Puerta 1", count: 7 },
  ],
  denied_reasons: [
    { reason: "expired_credential", count: 2 },
    { reason: "explosion_in_backend", count: 1 },
  ],
} as unknown as AccessMetrics;

const range = { from: "2026-11-01", to: "2026-11-02" };

describe("metricsToCsv", () => {
  it("incluye cabecera con rango y timestamp", () => {
    const { full } = metricsToCsv(baseMetrics, range);
    expect(full).toContain("Reporte de accesos");
    expect(full).toContain("Desde");
    expect(full).toContain("Hasta");
    expect(full).toContain("Generado");
  });

  it("cada sección contiene sus filas", () => {
    const { bySection } = metricsToCsv(baseMetrics, range);
    expect(bySection.summary).toContain("Personas dentro (ahora)");
    expect(bySection.hourly).toContain("08:00,10,2");
    expect(bySection.peaks).toContain("08:00,12");
    expect(bySection.daily).toContain("2026-11-01,10");
    expect(bySection.points).toContain("Puerta 1,7");
    expect(bySection.roles).toContain("Administrador,2");
    expect(bySection.denials).toContain("Credencial vencida");
  });

  it("raciones desconocidas aparecen sin romper", () => {
    const { bySection } = metricsToCsv(baseMetrics, range);
    expect(bySection.denials).toContain("explosion_in_backend");
  });

  it("porcentaje de rechazos se calcula bien", () => {
    const { bySection } = metricsToCsv(baseMetrics, range);
    // 2 de 3 ≈ 66.7 %
    expect(bySection.denials).toContain("66.7%");
  });

  it("full concatena todas las secciones y no deja líneas huérfanas", () => {
    const { full, bySection } = metricsToCsv(baseMetrics, range);
    for (const s of Object.values(bySection)) {
      if (s) expect(full).toContain(s.split("\n")[0]);
    }
  });

  it("no rompe con métricas vacías", () => {
    const empty = {
      people_currently_inside: 0,
      average_stay_minutes: null,
      denied_access_count: 0,
      busiest_hour: null,
    } as unknown as AccessMetrics;
    const { full } = metricsToCsv(empty, range);
    expect(full).toContain("Reporte de accesos");
  });

  it("escapa comas y comillas", () => {
    const m = {
      ...baseMetrics,
      access_by_point: [
        {
          access_point_id: "a",
          access_point_name: 'Puerta "principal", norte',
          count: 1,
        },
      ],
    } as unknown as AccessMetrics;
    const { bySection } = metricsToCsv(m, range);
    expect(bySection.points).toContain('"Puerta ""principal"", norte"');
  });
});
