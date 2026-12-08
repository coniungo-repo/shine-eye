import type { Level } from "../core/types";
import type { Numbered } from "../sheet/model";

/** Each line a finding points at, with its pins and the part to underline. */
export function lineMarks(numbered: Numbered[]): Map<number, { pins: number[]; mark?: string; level: Level }> {
	const marks = new Map<number, { pins: number[]; mark?: string; level: Level }>();
	for (const { n, finding: f } of numbered) {
		const line = f.evidence?.line ?? f.lines[0];
		if (!line) continue;
		const m = marks.get(line) ?? { pins: [], level: f.level };
		m.pins.push(n);
		if (f.evidence?.line === line && f.evidence.mark && !m.mark) m.mark = f.evidence.mark;
		marks.set(line, m);
	}
	return marks;
}
