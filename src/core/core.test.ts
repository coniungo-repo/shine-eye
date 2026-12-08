import { describe, expect, it } from "vitest";
import { check } from "./checks";
import { buildRows, findGutter, groupRows, humanLines, robotLines } from "./layout";
import { findPhones, headingKind, parse, parseExperience, parseSkills } from "./parse";
import type { Extracted, Line, Run } from "./types";

const run = (text: string, x: number, y: number, fontSize = 10, bold = false): Run => ({
	text,
	x,
	y,
	width: text.length * fontSize * 0.5,
	fontSize,
	bold,
});

const line = (text: string, extra: Partial<Line> = {}): Line => ({ text, page: 1, fontSize: 10, bold: false, ...extra });

/** A sidebar on the left (x 40–180) and main content on the right (x 220–560). */
function twoColumnPage(): Run[] {
	const runs: Run[] = [];
	for (let i = 0; i < 20; i++) {
		const y = 100 + i * 14;
		runs.push(run(`Side item ${i}`, 40, y));
		runs.push(run(`Main content line number ${i} with more words in it`, 220, y));
	}
	return runs;
}

/** One column with right-aligned dates on title rows and full-width bullets between them. */
function singleColumnPage(): Run[] {
	const runs: Run[] = [];
	for (let i = 0; i < 6; i++) {
		const y = 100 + i * 60;
		runs.push(run(`Role ${i}, Company`, 40, y, 10, true));
		runs.push(run("Jan 2020 – Present", 470, y));
		for (let j = 1; j <= 3; j++) {
			runs.push(run("• Shipped a thing that mattered to many people across the whole company today", 40, y + j * 14));
		}
	}
	return runs;
}

describe("layout", () => {
	it("groups runs on the same baseline into one row", () => {
		const rows = groupRows([run("Hello", 40, 100), run("world", 80, 100.6), run("Next", 40, 114)]);
		expect(rows).toHaveLength(2);
		expect(rows[0].map((r) => r.text)).toEqual(["Hello", "world"]);
	});

	it("finds the gutter in a two-column page", () => {
		const g = findGutter(groupRows(twoColumnPage()));
		expect(g).not.toBeNull();
		expect(g!.x0).toBeGreaterThan(90);
		expect(g!.x1).toBeLessThanOrEqual(225);
	});

	it("does not mistake right-aligned dates for a second column", () => {
		expect(findGutter(groupRows(singleColumnPage()))).toBeNull();
	});

	it("robot reading stitches columns together; human reading keeps them apart", () => {
		const runRows = groupRows(twoColumnPage());
		const rows = buildRows(runRows, findGutter(runRows));
		expect(robotLines(rows, 1)[0].text).toBe("Side item 0 Main content line number 0 with more words in it");
		const human = humanLines(rows, 1).map((l) => l.text);
		expect(human[0]).toBe("Side item 0");
		expect(human[20]).toMatch(/^Main content line number 0/);
	});
});

describe("parse", () => {
	it("recognises standard headings", () => {
		expect(headingKind("WORK EXPERIENCE")).toBe("experience");
		expect(headingKind("Skills & Tools:")).toBe("skills");
		expect(headingKind("Where I've worked")).toBeNull();
	});

	it("finds phones but not year ranges", () => {
		expect(findPhones("Call +234 803 123 4567 or 2019 - 2021")).toEqual(["+234 803 123 4567"]);
	});

	it("reads job entries from date ranges", () => {
		const entries = parseExperience([
			"Senior Engineer, Paystack Jan 2021 – Present",
			"• Built payouts",
			"Product Designer",
			"Flutterwave | 03/2018 - 12/2020",
		]);
		expect(entries).toHaveLength(2);
		expect(entries[0]).toMatchObject({ dates: "Jan 2021 – Present", title: "Senior Engineer, Paystack" });
		expect(entries[1].title).toBe("Flutterwave");
		expect(entries[1].detail).toBe("Product Designer");
	});

	it("splits skills lists", () => {
		expect(parseSkills(["Languages: TypeScript, Go, SQL", "• React • CI/CD"])).toEqual([
			"TypeScript",
			"Go",
			"SQL",
			"React",
			"CI/CD",
		]);
	});

	it("builds sections and flags non-standard headings in the same style", () => {
		const p = parse([
			line("Ada Obi", { fontSize: 20 }),
			line("ada@example.com · +234 803 123 4567"),
			line("EXPERIENCE", { bold: true }),
			line("Engineer, Acme Jan 2020 – Present"),
			line("WHAT I BRING", { bold: true }),
			line("Calm under pressure"),
			line("EDUCATION", { bold: true }),
			line("B.Sc Computer Science, University of Lagos 2019"),
		]);
		expect(p.name).toBe("Ada Obi");
		expect(p.emails).toEqual(["ada@example.com"]);
		expect(p.sections.map((s) => s.kind)).toEqual(["experience", "unknown", "education"]);
		expect(p.education).toHaveLength(1);
		expect(p.experience[0].title).toBe("Engineer, Acme");
	});
});

describe("checks", () => {
	const doc = (lines: Line[]): Extracted => ({ kind: "pdf", fileName: "x.pdf", pageCount: 1, lines, pages: [] });

	it("flags Nigerian personal details only when targeting abroad", () => {
		const lines = [
			line("Ada Obi", { fontSize: 20 }),
			line("ada@example.com +234 803 123 4567"),
			line("Date of Birth: 1 May 1998"),
			line("State of Origin: Enugu"),
			line("Marital Status: Single"),
			line("EXPERIENCE"),
			line("Engineer, Acme Jan 2020 – Present"),
		];
		const d = doc(lines);
		const p = parse(lines);
		const abroad = check(d, p, "abroad").issues.find((i) => i.id === "personal");
		expect(abroad?.evidence).toEqual(["Date of birth or age", "Marital status", "State of origin / LGA"]);
		expect(check(d, p, "nigeria").issues.find((i) => i.id === "personal")).toBeUndefined();
	});

	it("does not flag 'single' or names like Christian as personal details", () => {
		const lines = [line("Christian Okafor"), line("Built a single-page app for christian@example.com"), line("EXPERIENCE")];
		expect(check(doc(lines), parse(lines), "abroad").issues.find((i) => i.id === "personal")).toBeUndefined();
	});

	it("flags icon-font junk characters", () => {
		const lines = [line(" ada@example.com  +234 803 123 4567 and enough text to count as a real document")];
		expect(check(doc(lines), parse(lines), "abroad").issues.map((i) => i.id)).toContain("junk-chars");
	});
});

describe("experience edge cases", () => {
	it("ignores a wrapped bullet line above the next job", () => {
		const entries = parseExperience([
			"Designed the event pipeline that replaced nightly batch jobs with real-time reconciliation across",
			"four banks",
			"Software Engineer, Paystack Jul 2019 – Feb 2022",
		]);
		expect(entries[0]).toEqual({ dates: "Jul 2019 – Feb 2022", title: "Software Engineer, Paystack", detail: "" });
	});
});
