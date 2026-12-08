import { JUNK } from "../core/checks";
import type { Extracted, Finding, PageLayout } from "../core/types";

/** The sheet is drawn 480 wide; everything else follows the page's own shape. */
export const SHEET_W = 480;
const LEFT = 64;
const RIGHT = 452;

export interface SheetSeg {
	x0: number;
	x1: number;
	junk: boolean;
}

export interface SheetRow {
	/** The robot's line number. */
	line: number;
	y: number;
	/** Bar thickness, from the text size. */
	h: number;
	segs: SheetSeg[];
	/** Where the robot read straight across the gap between columns. */
	bridge?: { x0: number; x1: number; dot: number };
}

export interface SheetShape {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
	round: boolean;
}

export interface SheetPin {
	n: number;
	id: string;
	x: number;
	y: number;
}

export interface SheetPage {
	height: number;
	rows: SheetRow[];
	images: SheetShape[];
	/** A thin frame around the narrower column. */
	frame?: { x0: number; y0: number; x1: number; y1: number };
	pins: SheetPin[];
	/** The page is a picture with no text at all. */
	scanned?: boolean;
}

export interface Numbered {
	n: number;
	finding: Finding;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Draw each page of a PDF as the robot read it. */
function pdfPages(pages: PageLayout[], numbered: Numbered[]): SheetPage[] {
	let line = 1;
	return pages.map((p, pi) => {
		const H = Math.round((SHEET_W * p.height) / p.width);
		const ky = H / p.height;
		const segs = p.rows.flatMap((r) => r.segments);
		const xs = [...segs.flatMap((s) => [s.x0, s.x1]), ...p.images.flatMap((b) => [b.x0, b.x1])];
		const minX = xs.length ? Math.min(...xs) : 0;
		const maxX = xs.length ? Math.max(...xs) : p.width;
		const kx = (RIGHT - LEFT) / Math.max(maxX - minX, 1);
		const X = (x: number) => LEFT + (x - minX) * kx;
		const Y = (y: number) => y * ky;

		const rows: SheetRow[] = p.rows.map((r) => {
			const row: SheetRow = {
				line: line++,
				y: Y(r.baseline - r.fontSize * 0.33),
				h: clamp(r.fontSize * ky * 0.42, 3, 7),
				segs: r.segments.map((s) => ({ x0: X(s.x0), x1: Math.max(X(s.x1), X(s.x0) + 6), junk: JUNK.test(s.text) })),
			};
			const left = r.segments.filter((s) => s.col === 0);
			const right = r.segments.filter((s) => s.col === 1);
			const lastLeft = left[left.length - 1];
			const firstRight = right[0];
			if (lastLeft && firstRight && p.gutter) {
				row.bridge = { x0: X(lastLeft.x1) + 3, x1: X(firstRight.x0) - 3, dot: X((p.gutter.x0 + p.gutter.x1) / 2) };
			}
			return row;
		});

		const images: SheetShape[] = p.images.map((b) => {
			const w = b.x1 - b.x0;
			const h = b.y1 - b.y0;
			return { x0: X(b.x0), y0: Y(b.y0), x1: X(b.x1), y1: Y(b.y1), round: h / w > 0.7 && h / w < 1.45 };
		});

		let frame: SheetPage["frame"];
		if (p.gutter) {
			const g = p.gutter;
			const leftW = g.x0 - minX;
			const rightW = maxX - g.x1;
			const side = leftW <= rightW ? 0 : 1;
			const inSide = p.rows.filter((r) => r.segments.some((s) => s.col === side));
			const sideImages = p.images.filter((b) => (side === 0 ? b.x1 <= g.x1 : b.x0 >= g.x0));
			const tops = [...inSide.map((r) => r.top), ...sideImages.map((b) => b.y0)];
			const bottoms = [...inSide.map((r) => r.bottom), ...sideImages.map((b) => b.y1)];
			if (tops.length) {
				frame = {
					x0: side === 0 ? LEFT - 6 : X(g.x1) - 8,
					x1: side === 0 ? X(g.x0) + 8 : RIGHT + 6,
					y0: Y(Math.min(...tops)) - 10,
					y1: Y(Math.max(...bottoms)) + 10,
				};
			}
		}

		const pins = placePins(
			numbered
				.filter(({ finding }) => finding.pin?.page === pi + 1)
				.map(({ n, finding }) => ({
					n,
					id: finding.id,
					x: clamp(X(finding.pin?.x ?? 0) + 8, 16, SHEET_W - 16),
					y: clamp(Y(finding.pin?.y ?? 0), 14, H - 14),
				})),
		);

		return {
			height: H,
			rows,
			images,
			pins,
			...(frame ? { frame } : {}),
			...(rows.length === 0 ? { scanned: true } : {}),
		};
	});
}

/** Nudge pins apart so none sits on top of another. */
function placePins(pins: SheetPin[]): SheetPin[] {
	const placed: SheetPin[] = [];
	for (const pin of [...pins].sort((a, b) => a.n - b.n)) {
		const p = { ...pin };
		for (let tries = 0; tries < 6 && placed.some((q) => Math.abs(q.x - p.x) < 24 && Math.abs(q.y - p.y) < 24); tries++) {
			p.x = p.x + 26 > SHEET_W - 16 ? p.x - 26 : p.x + 26;
		}
		placed.push(p);
	}
	return placed;
}

/** A Word file has no page geometry, so draw one bar per line, as long as the line. */
function docxPages(doc: Extracted): SheetPage[] {
	const perPage = 34;
	const step = 18;
	const H = Math.round(SHEET_W * 1.414);
	const pages: SheetPage[] = [];
	for (let i = 0; i < Math.max(doc.lines.length, 1); i += perPage) {
		const chunk = doc.lines.slice(i, i + perPage);
		pages.push({
			height: H,
			images: [],
			pins: [],
			rows: chunk.map((l, j) => {
				const heading = l.headingStyle || l.bold;
				return {
					line: i + j + 1,
					y: 40 + j * step,
					h: heading ? 5 : 4,
					segs: [{ x0: LEFT, x1: clamp(LEFT + l.text.length * 4.4, LEFT + 16, RIGHT), junk: JUNK.test(l.text) }],
				};
			}),
		});
	}
	return pages;
}

export function sheetPages(doc: Extracted, numbered: Numbered[]): SheetPage[] {
	return doc.pages ? pdfPages(doc.pages, numbered) : docxPages(doc);
}

/** Number findings in the order they're listed. */
export function numberFindings(findings: Finding[]): Numbered[] {
	return findings.map((finding, i) => ({ n: i + 1, finding }));
}
