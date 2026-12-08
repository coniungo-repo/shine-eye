import type { Finding, Level, Report, Target } from "../core/types";
import { capitalise, plural } from "./format";

export interface Verdict {
	tone: "struggle" | "most" | "clean";
	headline: string;
	lead: string;
}

/** What to call a small finding in "Fix … and every check passes." */
const SHORT: Record<string, string> = {
	"country-code": "the phone number",
	ligatures: "the joined letters",
	"missing-skills": "the Skills heading",
	length: "the length",
	references: "the references line",
	"tiny-text": "the small text",
	pictures: "the pictures",
	"header-footer": "the page header",
};

const SERIOUS_LEAD: Record<string, string> = {
	"no-email": "The robot can't find your email, so a recruiter would have no way to reach you. It's a quick fix.",
	"missing-experience": "The robot can't find your Experience section, so your jobs weren't filed. A plain heading fixes it.",
	"text-boxes": "Some of your text sits in text boxes, which robots often skip. All of it can be fixed.",
	"header-footer": "Your contact details are in the page header, which many robots ignore. It's a quick fix.",
};

function count(findings: Finding[], level: Level): number {
	return findings.filter((f) => f.level === level).length;
}

/** The sentence that opens a clean result, from the checks that passed. */
function cleanOpening(passed: string[]): string {
	const bits = ["real text"];
	if (passed.includes("one column")) bits.unshift("one column");
	if (passed.includes("headings it knows")) bits.push("headings it knows");
	return `${capitalise(bits.join(", "))}.`;
}

export function finishLine(findings: Finding[]): string {
	const smalls = findings.filter((f) => f.level === "small");
	if (!findings.length) return "Every check passed";
	if (findings.length === 1 && smalls[0]) return `Fix ${SHORT[smalls[0].id] ?? "that one thing"} and every check passes`;
	return `Tidy the ${plural(findings.length, "small thing")} and every check passes`;
}

export function verdict(report: Report, target: Target): Verdict {
	const { findings } = report;
	const serious = findings.filter((f) => f.level === "serious");
	if (serious.length) {
		const columns = serious.find((f) => f.id === "columns");
		let lead: string;
		if (columns) {
			lead = `Your two columns got stitched together, so the robot ${
				columns.lost ? `lost your ${columns.lost} heading` : "read your lines out of order"
			}. Fancy templates did this, not you, and all of it can be fixed.`;
		} else {
			const first = serious[0];
			lead = (first && SERIOUS_LEAD[first.id]) ?? `${first?.title ?? "Something is wrong"}. All of it can be fixed.`;
		}
		return { tone: "struggle", headline: "Robots will struggle with this.", lead };
	}
	const worth = count(findings, "worth");
	if (worth) {
		const changes = worth === 1 ? "One change" : `${worth} quick changes`;
		return {
			tone: "most",
			headline: "Robots can read most of this.",
			lead: `Nothing serious. ${changes} would make it read cleanly${target === "abroad" ? " for recruiters abroad" : ""}.`,
		};
	}
	return {
		tone: "clean",
		headline: "Robots can read this cleanly.",
		lead: `${cleanOpening(report.passed)} ${finishLine(findings)}.`,
	};
}

/** The quiet line beside each group's heading. */
export function groupNote(level: Level, findings: Finding[], target: Target): string {
	const group = findings.filter((f) => f.level === level);
	if (level === "serious") {
		const fromColumns = group.every((f) => f.id === "columns" || f.cause === "columns");
		if (fromColumns && group.length === 2) return "Both come from the two columns";
		if (fromColumns && group.length > 2) return "All come from the two columns";
		if (fromColumns) return "Comes from the two columns";
		return group.length === 1 ? "Fix this first" : "Fix these first";
	}
	if (level === "worth") return target === "abroad" ? "Quick changes, big difference abroad" : "Quick changes";
	return "";
}
