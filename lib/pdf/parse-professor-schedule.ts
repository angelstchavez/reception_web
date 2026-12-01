export type ParsedAcademicSubject = {
  subject_code: string;
  subject_name: string;
  group_code: string;
};

export type ParsedProfessorSchedule = {
  full_name: string;
  subjects: ParsedAcademicSubject[];
};

/** Extracts the text layer from a text-based academic schedule PDF. */
export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const document = await pdfjs.getDocument({
    data: await file.arrayBuffer(),
    useWorkerFetch: false,
  }).promise;

  const pages: string[] = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .flatMap((item) => ("str" in item ? [item.str] : []))
      .join(" ");
    pages.push(pageText);
  }

  return pages.join("\n").replace(/\s+/g, " ").trim();
}

export function parseProfessorScheduleText(text: string): ParsedProfessorSchedule {
  const normalized = text.replace(/\s+/g, " ").trim();
  const nameMatch =
    normalized.match(/Nombre\s+(.+?)\s+N[uú]mero\s+de\s+Documento/i) ??
    normalized.match(/Programa\s+(.+?)\s+\d{1,3}(?:\.\d{3})+(?=\s)/i);
  if (!nameMatch?.[1]) {
    throw new Error("No se pudo identificar el nombre del profesor en el horario.");
  }

  const subjectPattern = /\b([A-Z]{2,5}\d{2,4})\s+([A-ZÁÉÍÓÚÜÑ][A-ZÁÉÍÓÚÜÑ0-9 .,'()-]{1,100}?)\s+(\d{1,3})-(?:CAMPUS|VIRTUAL)\b/gi;
  const subjects: ParsedAcademicSubject[] = [];
  for (const match of normalized.matchAll(subjectPattern)) {
    const subject_code = match[1].toUpperCase();
    const subject_name = match[2].replace(/\s+/g, " ").trim();
    const group_code = match[3];
    if (!subjects.some((item) => item.subject_code === subject_code && item.group_code === group_code)) {
      subjects.push({ subject_code, subject_name, group_code });
    }
  }

  if (subjects.length === 0) {
    throw new Error(
      "No se encontraron materias. Verifica que el PDF contenga texto seleccionable y una tabla de carga académica.",
    );
  }

  return { full_name: nameMatch[1].trim(), subjects };
}

export async function parseProfessorSchedule(file: File): Promise<ParsedProfessorSchedule> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Selecciona un archivo PDF.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("El PDF supera el tamaño máximo permitido de 10 MB.");
  }

  const text = await extractPdfText(file);
  if (text.length < 40) {
    throw new Error("El PDF no contiene texto suficiente. Si es un documento escaneado, requiere OCR antes de procesarlo.");
  }
  return parseProfessorScheduleText(text);
}
