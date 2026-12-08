import { describe, expect, it } from "vitest";
import type { Line } from "../core/types";
import { compareTerms, extractTerms, mentions, missingFrom, termOf } from "./terms";

const POSTING = `Senior Frontend Engineer (Remote, Lagos)

We're looking for someone with 5+ years of React and TypeScript.
You'll build our design system in Figma and React, and write tests with Jest.
Nice to have: Node.js, GraphQL, AWS and experience with our in-house tool, PayFlowX.
Must have a Bachelor's degree. NYSC certificate required for candidates in Nigeria.`;

const line = (text: string, source?: number): Line => ({ text, page: 1, fontSize: 10, bold: false, ...(source ? { source } : {}) });

describe("extractTerms", () => {
	const labels = extractTerms(POSTING).map((t) => t.label);

	it("finds known skills, most mentioned first", () => {
		expect(labels[0]).toBe("React");
		expect(labels).toEqual(expect.arrayContaining(["TypeScript", "Figma", "Jest", "Node.js", "GraphQL", "AWS", "Design systems", "Bachelor's degree", "NYSC"]));
	});

	it("keeps names it doesn't know, like a company's own tool", () => {
		expect(labels).toContain("PayFlowX");
	});

	it("leaves out places and everyday words", () => {
		for (const word of ["Remote", "Lagos", "Nigeria", "We're", "Senior"]) expect(labels).not.toContain(word);
	});

	it("only counts short names written the way the skill is", () => {
		expect(extractTerms("We go to clients' offices").map((t) => t.label)).not.toContain("Go");
		expect(extractTerms("Backend in Go and Python").map((t) => t.label)).toContain("Go");
		expect(extractTerms("Experience with R or Python").map((t) => t.label)).toContain("R");
		const ml = extractTerms("Some ML and TS experience").map((t) => t.label);
		expect(ml).toEqual(expect.arrayContaining(["Machine learning", "TypeScript"]));
		expect(ml).not.toContain("ML");
	});
});

describe("extractTerms on everyday postings", () => {
	const labels = (posting: string) => extractTerms(posting).map((t) => t.label);

	it("doesn't split names into their pieces", () => {
		const got = labels("Improve our CI/CD pipelines. Dashboards in Power BI. Proficient in MS Office. Strong user research skills.");
		expect(got).toEqual(expect.arrayContaining(["CI/CD", "Power BI", "Microsoft Office", "UX research"]));
		for (const piece of ["CI", "CD", "BI", "MS", "Research"]) expect(got).not.toContain(piece);
	});

	it("counts plurals once", () => {
		const got = labels("Experience with REST APIs and our API platform. Track SLAs and agree each SLA with partners.");
		expect(got.filter((l) => /^SLA/.test(l))).toEqual(["SLA"]);
		expect(got).not.toContain("APIs");
	});

	it("leaves out benefits and admin words", () => {
		const got = labels("Benefits: HMO, PFA pension, 13th month. Typing speed of 40 WPM. Comply with FIRS rules on VAT and WHT.");
		for (const word of ["HMO", "PFA", "WPM", "FIRS"]) expect(got).not.toContain(word);
		expect(got).toEqual(expect.arrayContaining(["VAT", "WHT"]));
	});

	it("finds names written like gRPC", () => {
		expect(labels("Services talk over gRPC and eBPF probes")).toEqual(expect.arrayContaining(["gRPC", "eBPF"]));
	});
});

describe("mentions", () => {
	it("only counts short names written like a name", () => {
		expect(mentions("Led the go-live for 3 banks", termOf("Go"))).toBe(false);
		expect(mentions("Services in Go and Python", termOf("Go"))).toBe(true);
		expect(mentions("Built dashboards in R", termOf("R"))).toBe(true);
		expect(mentions("Wrote a report for r/finance", termOf("R"))).toBe(false);
	});

	it("matches other names for the same thing", () => {
		const node = termOf("Node.js");
		expect(mentions("Built APIs in NodeJS", node)).toBe(true);
		expect(mentions("Built APIs in node", node)).toBe(true);
		expect(mentions("A nodelist", node)).toBe(false);
	});

	it("keeps C, C++ and C# apart", () => {
		expect(mentions("Wrote C# services", termOf("C++"))).toBe(false);
		expect(mentions("Wrote C++ services", termOf("C++"))).toBe(true);
		expect(mentions("Java and Kotlin", termOf("JavaScript"))).toBe(false);
	});

	it("lets hyphens and spaces stand in for each other", () => {
		expect(mentions("Strong problem-solving", termOf("Problem solving"))).toBe(true);
	});
});

describe("compareTerms", () => {
	// A two-column CV: the sidebar's skills got stitched onto the main column.
	const robot = [
		line("Chidi Okeke"),
		line("SKILLS EXPERIENCE"),
		line("React Senior Developer, Brightwave Pay"),
		line("Design Led the rebuild of the savings product"),
		line("systems Built dashboards in TypeScript"),
	];
	const human = [
		line("Chidi Okeke", 1),
		line("SKILLS", 2),
		line("React", 3),
		line("Design", 4),
		line("systems", 5),
		line("EXPERIENCE", 2),
		line("Senior Developer, Brightwave Pay", 3),
		line("Led the rebuild of the savings product", 4),
		line("Built dashboards in TypeScript", 5),
	];
	const tangled = new Set([3, 4, 5]);
	const terms = ["React", "Design systems", "TypeScript", "GraphQL"].map(termOf);
	const results = compareTerms(terms, robot, human, tangled);
	const byLabel = Object.fromEntries(results.map((r) => [r.term.label, r]));

	it("calls a term on a stitched line tangled", () => {
		expect(byLabel.React).toMatchObject({ status: "tangled", lines: [3] });
	});

	it("calls a term split when only a person can read it whole", () => {
		expect(byLabel["Design systems"]).toMatchObject({ status: "split", lines: [4, 5] });
	});

	it("calls a term missing when it isn't there", () => {
		expect(byLabel.GraphQL).toMatchObject({ status: "missing", lines: [] });
	});

	it("calls a term found on a clean line", () => {
		const r = compareTerms([termOf("TypeScript")], robot, human, new Set());
		expect(r[0]).toMatchObject({ status: "found", lines: [5] });
	});

	it("finds a term wrapped onto the next line in one column", () => {
		const r = compareTerms([termOf("Project management")], [line("Led project"), line("management for four teams")], [], new Set());
		expect(r[0]).toMatchObject({ status: "found", lines: [1, 2] });
	});
});

describe("missingFrom", () => {
	it("lists the terms a draft doesn't mention", () => {
		const terms = ["React", "GraphQL", "AWS"].map(termOf);
		expect(missingFrom(terms, "Skills: React, Amazon Web Services").map((t) => t.label)).toEqual(["GraphQL"]);
	});
});
