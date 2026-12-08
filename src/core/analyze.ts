import type { PDFDocumentProxy } from "pdfjs-dist";
import { check } from "./checks";
import { parse } from "./parse";
import type { Extracted, Parsed, Report, Target } from "./types";

export interface Analysis {
	doc: Extracted;
	parsed: Parsed;
	report: Report;
	/** Kept so the UI can render page previews. */
	pdf?: PDFDocumentProxy;
}

export async function analyzeFile(file: File): Promise<Omit<Analysis, "report">> {
	const data = await file.arrayBuffer();
	const name = file.name.toLowerCase();
	if (name.endsWith(".pdf") || file.type === "application/pdf") {
		const { loadPdf, extractPdf } = await import("./extract-pdf");
		const pdf = await loadPdf(data);
		const doc = await extractPdf(pdf, file.name);
		return { doc, parsed: parse(doc.lines), pdf };
	}
	if (name.endsWith(".docx")) {
		const { extractDocx } = await import("./extract-docx");
		const doc = await extractDocx(data, file.name);
		return { doc, parsed: parse(doc.lines) };
	}
	throw new Error("Upload a PDF or a Word (.docx) file. Older .doc files need to be saved as .docx first.");
}

export function report(doc: Extracted, parsed: Parsed, target: Target): Report {
	return check(doc, parsed, target);
}
