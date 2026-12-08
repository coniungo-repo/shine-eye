import type { PDFDocumentProxy } from "pdfjs-dist";
import { check } from "./checks";
import { humanOrder } from "./layout";
import { parse } from "./parse";
import type { Extracted, Line, Parsed, Report, Target } from "./types";

/** Files bigger than this are almost never a CV. */
export const MAX_BYTES = 10 * 1024 * 1024;

export type FileProblem = "doc" | "type" | "too-big" | "empty" | "locked" | "unreadable";

export class FileError extends Error {
	readonly problem: FileProblem;
	constructor(problem: FileProblem, message: string) {
		super(message);
		this.name = "FileError";
		this.problem = problem;
	}
}

export interface Analysis {
	file: { name: string; size: number };
	doc: Extracted;
	/** What the robot filed, read in its own order. */
	parsed: Parsed;
	/** Lines in the order a person reads them, each pointing back to the robot's line. */
	human: Line[];
	/** Kept so the UI can draw the original pages. */
	pdf?: PDFDocumentProxy;
}

export function kindOf(file: { name: string; type: string }): "pdf" | "docx" | "doc" | null {
	const name = file.name.toLowerCase();
	if (name.endsWith(".pdf") || file.type === "application/pdf") return "pdf";
	if (name.endsWith(".docx")) return "docx";
	if (name.endsWith(".doc") || file.type === "application/msword") return "doc";
	return null;
}

/** Check a file before reading it, so the home screen can say what's wrong straight away. */
export function screenFile(file: File): FileError | null {
	const kind = kindOf(file);
	if (kind === "doc") return new FileError("doc", "Older Word files (.doc) can't be read here. Save it as .docx or PDF and try again.");
	if (!kind) return new FileError("type", "Choose a PDF or a Word file (.docx).");
	if (file.size === 0) return new FileError("empty", "This file is empty.");
	if (file.size > MAX_BYTES) return new FileError("too-big", "This file is over 10 MB. A CV is usually well under 1 MB.");
	return null;
}

export async function analyzeFile(file: File): Promise<Analysis> {
	const problem = screenFile(file);
	if (problem) throw problem;
	const data = await file.arrayBuffer();
	const meta = { name: file.name, size: file.size };

	if (kindOf(file) === "pdf") {
		const { loadPdf, extractPdf, LockedPdfError } = await import("./extract-pdf");
		let pdf: PDFDocumentProxy;
		try {
			pdf = await loadPdf(data);
		} catch (error) {
			if (error instanceof LockedPdfError) throw new FileError("locked", error.message);
			throw new FileError("unreadable", "This file isn't a PDF we can open. Try saving it again from the app you made it in.");
		}
		const doc = await extractPdf(pdf, file.name);
		return { file: meta, doc, parsed: parse(doc.lines), human: humanOrder(doc.pages ?? []), pdf };
	}

	const { extractDocx } = await import("./extract-docx");
	let doc: Extracted;
	try {
		doc = await extractDocx(data, file.name);
	} catch {
		throw new FileError("unreadable", "This Word file wouldn't open. Try saving it again, or save it as PDF.");
	}
	return { file: meta, doc, parsed: parse(doc.lines), human: doc.lines };
}

export function report(analysis: Pick<Analysis, "doc" | "parsed">, target: Target): Report {
	return check(analysis.doc, analysis.parsed, target);
}
