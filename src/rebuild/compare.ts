import type { Level } from "../core/types";
import type { Run } from "../check/run";
import { plural } from "../lib/format";

export interface Cell {
	text: string;
	/** How bad it is, if it's a problem. */
	level: Level | null;
}

export interface CompareRow {
	label: string;
	before: Cell | null;
	after: Cell;
}

const has = (run: Run, id: string) => run.report.findings.find((f) => f.id === id);
const ok = (text: string): Cell => ({ text, level: null });

function order(run: Run): Cell {
	return has(run, "columns") ? { text: "No, columns mixed", level: "serious" } : ok("Yes");
}

function sections(run: Run): Cell {
	const kinds = new Set(run.analysis.parsed.sections.map((s) => s.kind));
	const exp = kinds.has("experience");
	const edu = kinds.has("education");
	if (exp && edu) return ok("Both");
	if (!exp && !edu) return { text: "Neither", level: "serious" };
	return { text: exp ? "Only Experience" : "Only Education", level: exp ? "worth" : "serious" };
}

function contact(run: Run): Cell {
	const email = !has(run, "no-email");
	const phone = !has(run, "no-phone");
	if (email && phone) return ok("Both");
	if (!email && !phone) return { text: "Neither", level: "serious" };
	return { text: email ? "No phone" : "No email", level: email ? "worth" : "serious" };
}

function junk(run: Run): Cell {
	const f = has(run, "junk");
	return f ? { text: `On ${plural(f.lines.length, "line")}`, level: "worth" } : ok("None");
}

function links(run: Run): Cell {
	return has(run, "hidden-links") ? { text: "Hidden in a word", level: "worth" } : ok("In full");
}

function personal(run: Run): Cell {
	return has(run, "photo") || has(run, "personal") ? { text: "Included", level: "worth" } : ok("Left out");
}

/** What changed between the old file and the one we made, in the checks people care about. */
export function compare(before: Run | null, after: Run): CompareRow[] {
	const rows: CompareRow[] = [];
	const add = (label: string, f: (r: Run) => Cell, show = true) => {
		if (show) rows.push({ label, before: before ? f(before) : null, after: f(after) });
	};
	add("Read in the right order", order);
	add("Experience and Education found", sections);
	const contactMoved = [before, after].some((r) => r && (has(r, "no-email") || has(r, "no-phone")));
	add("Email and phone found", contact, contactMoved);
	add("Junk characters", junk, Boolean(before && has(before, "junk")));
	const linkedin = [before, after].some((r) => r?.analysis.parsed.links.some((l) => /linkedin/i.test(l)) || (r && has(r, "hidden-links")));
	add(linkedin ? "LinkedIn address shown" : "Links written out", links, Boolean((before && has(before, "hidden-links")) || after.analysis.parsed.links.length));
	add("Photo and personal details", personal, after.target === "abroad");
	return rows;
}
