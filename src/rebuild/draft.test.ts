import { describe, expect, it } from "vitest";
import type { Line, Report } from "../core/types";
import { draftFrom, emptyDraft, jobsFrom, schoolsFrom } from "./draft";
import { estimatePages, fileBase, toPlain } from "./plain";

const section = (lines: string[], first = 10) => ({
	kind: "experience" as const,
	heading: "Experience",
	headingLine: first - 1,
	lines,
	lineNumbers: lines.map((_, i) => first + i),
});

describe("jobs", () => {
	it("splits role and employer, and keeps each part's line", () => {
		const [job] = jobsFrom(section(["Accounts Officer, Okafor & Partners, Lagos Mar 2019 – Present", "• Prepared monthly accounts", "• Cut month-end close by four days"]));
		expect(job).toMatchObject({
			title: "Accounts Officer",
			employer: "Okafor & Partners",
			town: "Lagos",
			start: "Mar 2019",
			current: true,
			points: "– Prepared monthly accounts\n– Cut month-end close by four days",
			from: { title: 10, points: [11, 12] },
		});
	});

	it("gives the last point back to the job before, not to the next job's title", () => {
		const jobs = jobsFrom(
			section([
				"Senior Developer, Bolt Feb 2022 – Present",
				"Led the rebuild of the savings product",
				"Mentored four junior engineers",
				"Developer, Acme Jun 2019 – Jan 2022",
				"Built merchant dashboards",
			]),
		);
		expect(jobs.map((j) => [j.title, j.employer])).toEqual([
			["Senior Developer", "Bolt"],
			["Developer", "Acme"],
		]);
		expect(jobs[0]?.points).toContain("Mentored four junior engineers");
	});
});

describe("schools", () => {
	it("puts the course before the school and the town with the school", () => {
		const [s] = schoolsFrom({ ...section(["B.Sc Computer Science, University of Nigeria, Nsukka 2014 – 2018"]), kind: "education" });
		expect(s).toMatchObject({ course: "B.Sc Computer Science", school: "University of Nigeria, Nsukka", start: "2014", end: "2018" });
	});
});

describe("draft from a CV", () => {
	const line = (text: string, source: number): Line => ({ text, page: 1, fontSize: 10, bold: false, source });
	const none: Report = { blocked: false, findings: [], passed: [], checks: 1 };

	it("adds the country code abroad, lists what it left out, and marks sections the robot lost", () => {
		const human = [
			line("Amaka Bello", 1),
			line("amaka@example.com · 0803 123 4567 · Yaba, Lagos", 2),
			line("Date of Birth: 1 May 1998", 3),
			line("EXPERIENCE", 4),
			line("Analyst, Acme Jan 2020 – Present", 5),
			line("EDUCATION", 9),
			line("B.Sc Economics, University of Lagos 2015 – 2019", 10),
		];
		const d = draftFrom({ human, robotKinds: ["experience"], robotName: "Amaka Bello", report: none, fileName: "cv.pdf", target: "abroad" });
		expect(d.phone).toBe("+234 803 123 4567");
		expect(d.town).toBe("Yaba, Lagos");
		expect(d.leftOut).toContain("date of birth");
		expect(d.includePersonal).toBe(false);
		expect(d.recovered).toEqual(["education"]);
		expect(d.from.email).toEqual([2]);
	});
});

describe("plain layout", () => {
	it("leaves out empty sections and names the file after the person", () => {
		const d = { ...emptyDraft(), name: "Chidi Okeke", email: "chidi@example.com", skills: "Excel, Sage" };
		const plain = toPlain(d);
		expect(plain.sections.map((s) => s.title)).toEqual(["Skills"]);
		expect(fileBase(d)).toBe("chidi-okeke-cv");
		expect(estimatePages(plain)).toBe(1);
	});
});
