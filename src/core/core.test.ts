import { describe, expect, it } from "vitest";
import { check, withCountryCode } from "./checks";
import { buildRows, findGutter, groupRows, humanLines, humanOrder, robotLines } from "./layout";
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
			"Senior Engineer, Harmattan Labs Jan 2021 – Present",
			"• Built payouts",
			"Product Designer",
			"Flutterwave | 03/2018 - 12/2020",
		]);
		expect(entries).toHaveLength(2);
		expect(entries[0]).toMatchObject({ dates: "Jan 2021 – Present", title: "Senior Engineer, Harmattan Labs" });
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
			line("Amaka Bello", { fontSize: 20 }),
			line("amaka@example.com · +234 803 123 4567"),
			line("EXPERIENCE", { bold: true }),
			line("Engineer, Acme Jan 2020 – Present"),
			line("WHAT I BRING", { bold: true }),
			line("Calm under pressure"),
			line("EDUCATION", { bold: true }),
			line("B.Sc Computer Science, Lagoon City University 2019"),
		]);
		expect(p.name).toBe("Amaka Bello");
		expect(p.sections.map((s) => s.headingLine)).toEqual([3, 5, 7]);
		expect(p.sections[0]?.lineNumbers).toEqual([4]);
		expect(p.emails).toEqual(["amaka@example.com"]);
		expect(p.sections.map((s) => s.kind)).toEqual(["experience", "unknown", "education"]);
		expect(p.education).toHaveLength(1);
		expect(p.experience[0].title).toBe("Engineer, Acme");
	});
});

describe("checks", () => {
	const doc = (lines: Line[]): Extracted => ({ kind: "pdf", fileName: "x.pdf", pageCount: 1, lines, pages: [] });
	const ids = (lines: Line[], target: "abroad" | "nigeria" = "abroad") =>
		check(doc(lines), parse(lines), target).findings.map((f) => f.id);

	it("flags Nigerian personal details only when applying abroad", () => {
		const lines = [
			line("Amaka Bello", { fontSize: 20 }),
			line("amaka@example.com +234 803 123 4567"),
			line("Date of Birth: 1 May 1998"),
			line("State of Origin: Enugu"),
			line("Marital Status: Single"),
			line("EXPERIENCE"),
			line("Engineer, Acme Jan 2020 – Present"),
		];
		const abroad = check(doc(lines), parse(lines), "abroad").findings.find((f) => f.id === "personal");
		expect(abroad?.level).toBe("worth");
		expect(abroad?.lines).toEqual([3, 4, 5]);
		expect(abroad?.evidence).toMatchObject({ line: 3, mark: "Date of Birth" });
		expect(abroad?.explain).toContain("date of birth, state of origin and marital status");
		expect(ids(lines, "nigeria")).not.toContain("personal");
	});

	it("does not flag 'single' or names like Christian as personal details", () => {
		const lines = [
			line("Christian Okeke"),
			line("Built a single-page app for christian@example.com with plenty of words"),
			line("EXPERIENCE"),
		];
		expect(ids(lines)).not.toContain("personal");
	});

	it("flags icon-font junk characters with the line they're on", () => {
		const lines = [line("\uE001 amaka@example.com \uE002 +234 803 123 4567 and enough text to count as a real document")];
		const junk = check(doc(lines), parse(lines), "abroad").findings.find((f) => f.id === "junk");
		expect(junk).toMatchObject({ level: "worth", lines: [1] });
	});

	it("blocks a file with no text, like a scan", () => {
		const r = check(doc([line("  ")]), parse([line("  ")]), "abroad");
		expect(r).toMatchObject({ blocked: true, findings: [] });
	});

	it("asks for a country code only when applying abroad", () => {
		const lines = [
			line("Chidi Okeke", { fontSize: 20 }),
			line("chidi@example.com · 0803 123 4567"),
			line("EXPERIENCE", { bold: true }),
			line("Engineer, Acme Jan 2020 – Present and a few more words to be real"),
		];
		const f = check(doc(lines), parse(lines), "abroad").findings.find((x) => x.id === "country-code");
		expect(f).toMatchObject({ level: "small", lines: [2], evidence: { mark: "0803 123 4567" } });
		expect(f?.fix).toBe("write it as +234 803 123 4567.");
		expect(ids(lines, "nigeria")).not.toContain("country-code");
		expect(withCountryCode("+234 803 123 4567")).toBeNull();
	});

	it("puts serious findings first and counts the checks that ran", () => {
		const lines = [line("Chidi Okeke"), line("Just a lot of words with no email and no phone and no headings at all here")];
		const r = check(doc(lines), parse(lines), "abroad");
		expect(r.findings[0]?.level).toBe("serious");
		const order = r.findings.map((f) => f.level);
		expect([...order].sort((a, b) => ["serious", "worth", "small"].indexOf(a) - ["serious", "worth", "small"].indexOf(b))).toEqual(order);
		expect(r.passed[0]).toBe("real text, not a picture");
		expect(r.checks).toBe(r.passed.length + new Set(r.findings.map((f) => checkOf(f.id))).size);
	});

	it("traces a heading glued across two columns back to the robot's line", () => {
		const runs: Run[] = [];
		const left = ["CONTACT", "amaka@example.com", "+234 803 123 4567", "Lagos", "EDUCATION", "B.Sc, Lagoon City University", "SKILLS", "Figma", "Research", "Writing"];
		const right = ["EXPERIENCE", "Designer, Acme Jan 2020 – Present", "• Led the redesign of the app", "• Ran research with users", "Designer, Bolt Mar 2018 – Dec 2019", "• Shipped the driver app", "• Built a design system", "• Wrote the guidelines", "• Mentored two designers", "• Ran weekly critiques"];
		left.forEach((t, i) => runs.push(run(t, 40, 120 + i * 14)));
		right.forEach((t, i) => runs.push(run(t, 220, 120 + i * 14)));
		runs.push(run("Amaka Bello", 40, 80, 20));
		const runRows = groupRows(runs);
		const gutter = findGutter(runRows);
		const rows = buildRows(runRows, gutter);
		const page = { width: 600, height: 800, rows, gutter, imageCount: 0, images: [], links: [] };
		const robot = robotLines(rows, 1);
		const d: Extracted = { kind: "pdf", fileName: "x.pdf", pageCount: 1, lines: robot, pages: [page] };
		const r = check(d, parse(robot), "abroad");
		const columns = r.findings.find((f) => f.id === "columns");
		expect(columns?.lost).toBe("Education");
		expect(columns?.evidence).toMatchObject({ line: 6, mark: "EDUCATION" });
		expect(columns?.pin?.page).toBe(1);
		const exp = r.findings.find((f) => f.id === "missing-experience");
		expect(exp).toMatchObject({ level: "serious", cause: "columns", lines: [2] });
		expect(r.findings.map((f) => f.id)).not.toContain("missing-education");

		// Reading it the way a person does gets the sections back, still pointing at the robot's lines.
		const human = humanOrder([page]);
		const kinds = parse(human).sections.map((s) => s.kind);
		expect(kinds).toEqual(expect.arrayContaining(["experience", "education", "skills"]));
		expect(human.find((l) => l.text === "EDUCATION")?.source).toBe(6);
	});
});

/** Findings that come from the same check. */
function checkOf(id: string): string {
	if (id === "no-email" || id === "no-phone") return "contact";
	if (id.startsWith("missing-") || id === "odd-headings") return "headings";
	if (id === "photo" || id === "pictures") return "images";
	if (id === "ligatures") return "junk";
	return id;
}

describe("experience edge cases", () => {
	it("ignores a wrapped bullet line above the next job", () => {
		const entries = parseExperience([
			"Designed the event pipeline that replaced nightly batch jobs with real-time reconciliation across",
			"four banks",
			"Software Engineer, Harmattan Labs Jul 2019 – Feb 2022",
		]);
		expect(entries[0]).toEqual({ dates: "Jul 2019 – Feb 2022", title: "Software Engineer, Harmattan Labs", detail: "", index: 2 });
	});
});
