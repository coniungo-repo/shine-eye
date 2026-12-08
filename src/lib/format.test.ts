import { describe, expect, it } from "vitest";
import type { Finding, Report } from "../core/types";
import { compactLines, fileSize, lineRef, listWords } from "./format";
import { finishLine, groupNote, verdict } from "./verdict";

const finding = (over: Partial<Finding>): Finding => ({ id: "x", level: "worth", title: "T", explain: "", fix: "", lines: [], ...over });
const report = (findings: Finding[], passed = ["one column", "headings it knows"]): Report => ({ blocked: false, findings, passed, checks: 12 });

describe("line references", () => {
	it("lists a few lines and turns runs into ranges", () => {
		expect(lineRef([8])).toBe("line 8");
		expect(lineRef([6, 7])).toBe("lines 6, 7");
		expect(lineRef([5, 6, 7, 8, 12])).toBe("lines 5–8, 12");
	});

	it("gives the span when there are too many to list", () => {
		expect(compactLines([6, 8, 10, 12, 15])).toBe("6–15");
	});

	it("says where it is when there are no lines", () => {
		expect(lineRef([], "top")).toBe("top");
	});
});

describe("words", () => {
	it("joins lists and sizes files the way people say them", () => {
		expect(listWords(["a", "b", "c"])).toBe("a, b and c");
		expect(fileSize(240 * 1024)).toBe("240 KB");
		expect(fileSize(1.5 * 1024 * 1024)).toBe("1.5 MB");
	});
});

describe("verdict", () => {
	it("names the heading the columns lost", () => {
		const v = verdict(report([finding({ id: "columns", level: "serious", lost: "Education" })]), "abroad");
		expect(v.headline).toBe("Robots will struggle with this.");
		expect(v.lead).toContain("lost your Education heading");
	});

	it("says most of it reads when nothing is serious", () => {
		expect(verdict(report([finding({})]), "abroad").lead).toBe("Nothing serious. One change would make it read cleanly for recruiters abroad.");
	});

	it("names the one small thing left on a clean result", () => {
		const v = verdict(report([finding({ id: "country-code", level: "small" })]), "abroad");
		expect(v.headline).toBe("Robots can read this cleanly.");
		expect(v.lead).toBe("One column, real text, headings it knows. Fix the phone number and every check passes.");
		expect(finishLine([])).toBe("Every check passed");
	});

	it("says when every serious problem comes from the columns", () => {
		const findings = [finding({ id: "columns", level: "serious" }), finding({ id: "missing-experience", level: "serious", cause: "columns" })];
		expect(groupNote("serious", findings, "abroad")).toBe("Both come from the two columns");
		expect(groupNote("serious", [finding({ id: "no-email", level: "serious" })], "abroad")).toBe("Fix this first");
		expect(groupNote("worth", [], "nigeria")).toBe("Quick changes");
	});
});
