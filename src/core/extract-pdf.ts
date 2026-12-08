import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { buildRows, findGutter, groupRows, robotLines } from "./layout";
import type { Extracted, PageLayout, Run } from "./types";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const IMAGE_OPS = new Set<number>([
	pdfjs.OPS.paintImageXObject,
	pdfjs.OPS.paintInlineImageXObject,
	pdfjs.OPS.paintImageXObjectRepeat,
]);

export async function loadPdf(data: ArrayBuffer): Promise<PDFDocumentProxy> {
	return pdfjs.getDocument({ data: new Uint8Array(data) }).promise;
}

function fontIsBold(page: pdfjs.PDFPageProxy, fontName: string): boolean {
	try {
		const font = page.commonObjs.get(fontName) as { name?: string; bold?: boolean; black?: boolean } | null;
		if (!font) return false;
		return Boolean(font.bold || font.black || /bold|black|heavy|semibold|demi/i.test(font.name ?? ""));
	} catch {
		return false;
	}
}

export async function extractPdf(doc: PDFDocumentProxy, fileName: string): Promise<Extracted> {
	const pages: PageLayout[] = [];
	const lines: Extracted["lines"] = [];

	for (let n = 1; n <= doc.numPages; n++) {
		const page = await doc.getPage(n);
		const viewport = page.getViewport({ scale: 1 });
		const ops = await page.getOperatorList();
		const imageCount = ops.fnArray.filter((op) => IMAGE_OPS.has(op)).length;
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

		pages.push({ width: viewport.width, height: viewport.height, rows, gutter, imageCount, links });
		lines.push(...robotLines(rows, n));
		page.cleanup();
	}

	return { kind: "pdf", fileName, pageCount: doc.numPages, lines, pages };
}
