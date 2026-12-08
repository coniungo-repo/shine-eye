import type { SheetPage, SheetRow } from "./model";

/**
 * A made-up two-column CV, drawn the way the robot reads it, for the home page.
 * Lengths are fractions of each column's width.
 */
const SIDE = { x0: 64, x1: 172 };
const MAIN = { x0: 200, x1: 450 };
const span = (c: { x0: number; x1: number }, f: number) => ({ x0: c.x0, x1: c.x0 + (c.x1 - c.x0) * f, junk: false });

const main: [number, number][] = [
	[1, 0.72],
	[2, 0.52],
	[4, 0.28],
	[5, 0.96],
	[7, 0.47],
	[8, 0.88],
	[9, 0.94],
	[10, 0.78],
	[11, 0.24],
	[12, 0.96],
	[14, 0.92],
	[15, 0.84],
	[16, 0.98],
	[17, 0.72],
	[18, 0.96],
	[19, 0.88],
	[20, 0.5],
	[21, 0.92],
	[22, 0.84],
	[23, 0.98],
	[24, 0.78],
	[25, 0.92],
	[26, 0.64],
	[27, 0.88],
	[29, 0.92],
	[30, 0.6],
	[32, 0.64],
];
const side: Record<number, number> = { 7: 0.55, 8: 0.85, 9: 0.75, 10: 0.78, 11: 0.92, 12: 0.85, 14: 0.66, 15: 0.86, 16: 0.72, 17: 0.9, 18: 0.84, 19: 0.62 };
const junk = new Set([8, 9]);

export const EXAMPLE: SheetPage = (() => {
	const rows: SheetRow[] = main.map(([slot, f], i) => {
		const y = 22 + slot * 18;
		const s = side[slot];
		const segs = [];
		if (s !== undefined) segs.push({ ...span(SIDE, s), x0: junk.has(slot) ? SIDE.x0 + 12 : SIDE.x0, junk: junk.has(slot) });
		segs.push(span(MAIN, f));
		const row: SheetRow = { line: i + 1, y, h: slot === 1 ? 6 : 5, segs };
		if (s !== undefined) row.bridge = { x0: SIDE.x0 + (SIDE.x1 - SIDE.x0) * s + 4, x1: MAIN.x0 - 4, dot: 186 };
		return row;
	});
	const pinAt = (line: number, n: number, id: string) => {
		const r = rows[line - 1];
		const last = r?.segs[r.segs.length - 1];
		return { n, id, x: (last?.x1 ?? 0) + 14, y: r?.y ?? 0 };
	};
	return {
		height: 640,
		rows,
		images: [{ x0: 88, y0: 26, x1: 148, y1: 86, round: true }],
		frame: { x0: 58, y0: 14, x1: 182, y1: 620 },
		pins: [
			{ n: 1, id: "columns", x: 186, y: 22 + 13 * 18 },
			pinAt(5, 2, "missing-experience"),
			pinAt(6, 3, "junk"),
			pinAt(8, 4, "hidden-links"),
			pinAt(9, 5, "personal"),
			{ n: 6, id: "photo", x: 150, y: 30 },
			pinAt(27, 7, "references"),
		],
	};
})();
