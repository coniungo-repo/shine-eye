import { type Analysis, report } from "../core/analyze";
import type { Report, Target } from "../core/types";
import { type Numbered, numberFindings, type SheetPage, sheetPages } from "../sheet/model";

/** One file, checked for one target. */
export interface Run {
	analysis: Analysis;
	target: Target;
	report: Report;
	numbered: Numbered[];
	pages: SheetPage[];
}

export function makeRun(analysis: Analysis, target: Target): Run {
	const r = report(analysis, target);
	const numbered = numberFindings(r.findings);
	return { analysis, target, report: r, numbered, pages: sheetPages(analysis.doc, numbered) };
}

export function pagesLabel(run: Run): string {
	return String(run.analysis.doc.pageCount);
}

/** The page a robot line is on. */
export function pageOfLine(run: Run, line: number): number {
	const i = run.pages.findIndex((p) => p.rows.some((r) => r.line === line));
	return i >= 0 ? i + 1 : 1;
}
