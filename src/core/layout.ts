import type { Gutter, Line, Row, Run, Segment } from "./types";

/** Group runs on one page into visual rows (same baseline, give or take). */
export function groupRows(runs: Run[]): Run[][] {
	const sorted = runs
		.filter((r) => r.text.trim() !== "")
		.sort((a, b) => a.y - b.y || a.x - b.x);
	const rows: Run[][] = [];
	let current: Run[] = [];
	let baseline = Number.NaN;
	let size = 0;
	for (const run of sorted) {
		const tol = Math.max(Math.min(size || run.fontSize, run.fontSize) * 0.45, 1);
		if (current.length && Math.abs(run.y - baseline) <= tol) {
			current.push(run);
		} else {
			if (current.length) rows.push(current);
			current = [run];
			baseline = run.y;
			size = run.fontSize;
		}
	}
	if (current.length) rows.push(current);
	return rows.map((r) => r.sort((a, b) => a.x - b.x));
}

/** Join runs left to right, adding spaces where there is a visible gap. */
function joinRuns(runs: Run[]): string {
	let out = "";
	let prevEnd = Number.NaN;
	for (const r of runs) {
		const gap = r.x - prevEnd;
		if (out && gap > r.fontSize * 0.15 && !out.endsWith(" ") && !r.text.startsWith(" ")) {
			out += " ";
		}
		out += r.text;
		prevEnd = r.x + r.width;
	}
	return out.replace(/\s+/g, " ").trim();
}

/** Split a row into chunks wherever the horizontal gap is large. */
function splitChunks(runs: Run[]): Run[][] {
	const chunks: Run[][] = [];
	let prevEnd = Number.NaN;
	for (const r of runs) {
		const gap = r.x - prevEnd;
		if (!chunks.length || gap > Math.max(r.fontSize * 1.5, 12)) chunks.push([r]);
		else chunks[chunks.length - 1].push(r);
		prevEnd = Math.max(Number.isNaN(prevEnd) ? 0 : prevEnd, r.x + r.width);
	}
	return chunks;
}

/**
 * Look for a vertical strip of empty space that most rows don't cross,
 * with text on both sides. That strip is the gap between two columns.
 */
export function findGutter(rows: Run[][]): Gutter | null {
	if (rows.length < 8) return null;
	const all = rows.flat();
	const minX = Math.min(...all.map((r) => r.x));
	const maxX = Math.max(...all.map((r) => r.x + r.width));
	const span = maxX - minX;
	if (span < 100) return null;

	const buckets = 160;
	const bw = span / buckets;
	const coverage = new Array<number>(buckets).fill(0);
	for (const row of rows) {
		const hit = new Uint8Array(buckets);
		for (const r of row) {
			const b0 = Math.max(0, Math.floor((r.x - minX) / bw));
			const b1 = Math.min(buckets - 1, Math.floor((r.x + r.width - minX) / bw));
			for (let b = b0; b <= b1; b++) hit[b] = 1;
		}
		for (let b = 0; b < buckets; b++) coverage[b] += hit[b];
	}

	const limit = rows.length * 0.12;
	const lo = Math.floor(buckets * 0.15);
	const hi = Math.ceil(buckets * 0.85);
	let best: [number, number] | null = null;
	let start = -1;
	for (let b = lo; b <= hi; b++) {
		const open = b < hi && coverage[b] <= limit;
		if (open && start < 0) start = b;
		if (!open && start >= 0) {
			if (!best || b - start > best[1] - best[0]) best = [start, b];
			start = -1;
		}
	}
	if (!best || (best[1] - best[0]) * bw < Math.max(span * 0.015, 6)) return null;

	const gutter = { x0: minX + best[0] * bw, x1: minX + best[1] * bw };
	const hasLeft = rows.map((row) => row.some((r) => r.x + r.width <= gutter.x0 + bw));
	const hasRight = rows.map((row) => row.some((r) => r.x >= gutter.x1 - bw));
	const need = Math.max(4, rows.length * 0.2);
	// A real column holds runs of consecutive lines. Right-aligned dates sit on
	// isolated rows with full-width text between them, so they fail this.
	const flowing = (flags: boolean[]) => {
		const count = flags.filter(Boolean).length;
		const paired = flags.filter((f, i) => f && (flags[i + 1] || flags[i - 1])).length;
		return count >= need && paired / count >= 0.5;
	};
	return flowing(hasLeft) && flowing(hasRight) ? gutter : null;
}

/**
 * Which column a piece of text is in. Sidebar lines often run a little into the gap,
 * so a piece counts as left if it ends before the right column starts, and the other way round.
 */
function columnOf(x0: number, x1: number, g: Gutter | null): number {
	if (!g) return -1;
	if (x1 <= g.x1 - 2) return 0;
	if (x0 >= g.x0 + 2) return 1;
	return -1;
}

export function buildRows(runRows: Run[][], gutter: Gutter | null): Row[] {
	return runRows.map((runs) => {
		const segments: Segment[] = splitChunks(runs).map((c) => {
			const x0 = c[0].x;
			const x1 = Math.max(...c.map((r) => r.x + r.width));
			return { x0, x1, text: joinRuns(c), col: columnOf(x0, x1, gutter) };
		});
		const fontSize = Math.max(...runs.map((r) => r.fontSize));
		const baseline = runs[0].y;
		return {
			baseline,
			top: baseline - fontSize * 0.85,
			bottom: baseline + fontSize * 0.25,
			fontSize,
			bold: runs.every((r) => r.bold),
			segments,
		};
	});
}

/** How a simple parser reads: straight across the page, row by row. */
export function robotLines(rows: Row[], page: number): Line[] {
	return rows.map((row) => ({
		text: row.segments
			.map((s) => s.text)
			.join(" ")
			.trim(),
		page,
		fontSize: row.fontSize,
		bold: row.bold,
	}));
}

/**
 * How a human reads: full-width rows break the page into bands; each band is read column by column.
 * `firstLine` is the robot's line number for the page's first row, so each line can point back to it.
 */
export function humanLines(rows: Row[], page: number, firstLine = 1): Line[] {
	const out: Line[] = [];
	let band: number[] = [];
	const flush = () => {
		// Read first whichever column starts higher up, like a person does.
		const firstRow = (col: number) => band.find((i) => rows[i]?.segments.some((s) => s.col === col)) ?? Number.POSITIVE_INFINITY;
		const order = firstRow(1) < firstRow(0) ? [1, 0] : [0, 1];
		for (const col of order) {
			for (const i of band) {
				const row = rows[i];
				const segs = row.segments.filter((s) => s.col === col);
				if (segs.length) {
					out.push({
						text: segs.map((s) => s.text).join(" "),
						page,
						fontSize: row.fontSize,
						bold: row.bold,
						source: firstLine + i,
					});
				}
			}
		}
		band = [];
	};
	rows.forEach((row, i) => {
		if (row.segments.some((s) => s.col === -1)) {
			flush();
			out.push({ ...robotLines([row], page)[0], source: firstLine + i });
		} else {
			band.push(i);
		}
	});
	flush();
	return out;
}

/** The whole document in human reading order, each line pointing back to the robot's line number. */
export function humanOrder(pages: { rows: Row[] }[]): Line[] {
	const out: Line[] = [];
	let first = 1;
	pages.forEach((p, i) => {
		out.push(...humanLines(p.rows, i + 1, first));
		first += p.rows.length;
	});
	return out;
}
