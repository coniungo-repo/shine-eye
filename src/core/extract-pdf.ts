import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { buildRows, findGutter, groupRows, robotLines } from "./layout";
import type { Box, Extracted, PageLayout, Run } from "./types";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const IMAGE_OPS = new Set<number>([
	pdfjs.OPS.paintImageXObject,
	pdfjs.OPS.paintInlineImageXObject,
	pdfjs.OPS.paintImageXObjectRepeat,
	pdfjs.OPS.paintImageMaskXObject,
]);

/** Pictures smaller than this (in points, either side) are icons, not photos or logos. */
const MIN_IMAGE = 24;

export class LockedPdfError extends Error {
	constructor() {
		super("This PDF is locked with a password.");
		this.name = "LockedPdfError";
	}
}

export class UnreadablePdfError extends Error {
	constructor() {
		super("This file isn't a PDF we can open.");
		this.name = "UnreadablePdfError";
	}
}

export async function loadPdf(data: ArrayBuffer): Promise<PDFDocumentProxy> {
	// With no onPassword handler, pdf.js rejects a locked file with a PasswordException.
	const task = pdfjs.getDocument({ data: new Uint8Array(data) });
	try {
		return await task.promise;
	} catch (error) {
		const name = (error as { name?: string } | null)?.name;
		if (name === "PasswordException") throw new LockedPdfError();
		throw new UnreadablePdfError();
	}
}

function fontIsBold(page: PDFPageProxy, fontName: string): boolean {
	try {
		const font = page.commonObjs.get(fontName) as { name?: string; bold?: boolean; black?: boolean } | null;
		if (!font) return false;
		return Boolean(font.bold || font.black || /bold|black|heavy|semibold|demi/i.test(font.name ?? ""));
	} catch {
		return false;
	}
}

type Matrix = [number, number, number, number, number, number];

function multiply(m: Matrix, n: Matrix): Matrix {
	return [
		m[0] * n[0] + m[2] * n[1],
		m[1] * n[0] + m[3] * n[1],
		m[0] * n[2] + m[2] * n[3],
		m[1] * n[2] + m[3] * n[3],
		m[0] * n[4] + m[2] * n[5] + m[4],
		m[1] * n[4] + m[3] * n[5] + m[5],
	];
}

/** Follow the drawing operators to find where each picture lands on the page. */
function imageBoxes(
	ops: { fnArray: number[]; argsArray: unknown[] },
	toViewport: (x: number, y: number) => number[],
): { count: number; boxes: Box[] } {
	let ctm: Matrix = [1, 0, 0, 1, 0, 0];
	const stack: Matrix[] = [];
	const boxes: Box[] = [];
	let count = 0;
	ops.fnArray.forEach((fn, i) => {
		const args = ops.argsArray[i] as unknown[] | null;
		if (fn === pdfjs.OPS.save) stack.push(ctm);
		else if (fn === pdfjs.OPS.restore) ctm = stack.pop() ?? ctm;
		else if (fn === pdfjs.OPS.transform && args) ctm = multiply(ctm, args as Matrix);
		else if (fn === pdfjs.OPS.paintFormXObjectBegin) {
			stack.push(ctm);
			const m = args?.[0];
			if (Array.isArray(m) && m.length === 6) ctm = multiply(ctm, m as Matrix);
		} else if (fn === pdfjs.OPS.paintFormXObjectEnd) ctm = stack.pop() ?? ctm;
		else if (IMAGE_OPS.has(fn)) {
			count++;
			const corners = [
				[0, 0],
				[1, 0],
				[0, 1],
				[1, 1],
			].map(([u, v]) => toViewport(ctm[0] * u + ctm[2] * v + ctm[4], ctm[1] * u + ctm[3] * v + ctm[5]));
			const xs = corners.map((c) => c[0]);
			const ys = corners.map((c) => c[1]);
			const box = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
			if (box.x1 - box.x0 >= MIN_IMAGE && box.y1 - box.y0 >= MIN_IMAGE) boxes.push(box);
		}
	});
	return { count, boxes };
}

export async function extractPdf(doc: PDFDocumentProxy, fileName: string): Promise<Extracted> {
	const pages: PageLayout[] = [];
	const lines: Extracted["lines"] = [];

	for (let n = 1; n <= doc.numPages; n++) {
		const page = await doc.getPage(n);
		const viewport = page.getViewport({ scale: 1 });
		const ops = await page.getOperatorList();
		const { count: imageCount, boxes: images } = imageBoxes(ops, (x, y) => viewport.convertToViewportPoint(x, y));
		const content = await page.getTextContent();

		const boldCache = new Map<string, boolean>();
		const runs: Run[] = [];
		for (const item of content.items) {
			if (!("str" in item) || !item.str) continue;
			const [a, b, c, d, e, f] = item.transform as number[];
			const [x, y] = viewport.convertToViewportPoint(e, f);
			const fontSize = Math.hypot(c, d) || Math.hypot(a, b) || item.height;
			if (!boldCache.has(item.fontName)) boldCache.set(item.fontName, fontIsBold(page, item.fontName));
			runs.push({ text: item.str, x, y, width: item.width, fontSize, bold: boldCache.get(item.fontName) ?? false });
		}

		const runRows = groupRows(runs);
		const gutter = findGutter(runRows);
		const rows = buildRows(runRows, gutter);

		const annotations = await page.getAnnotations();
		const links = annotations
			.filter((a) => a.subtype === "Link" && typeof a.url === "string")
			.map((a) => {
				const [x0, y0] = viewport.convertToViewportPoint(a.rect[0], a.rect[1]);
				const [x1, y1] = viewport.convertToViewportPoint(a.rect[2], a.rect[3]);
				return { url: a.url as string, x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1) };
			});

		pages.push({ width: viewport.width, height: viewport.height, rows, gutter, imageCount, images, links });
		lines.push(...robotLines(rows, n));
		page.cleanup();
	}

	return { kind: "pdf", fileName, pageCount: doc.numPages, lines, pages };
}
