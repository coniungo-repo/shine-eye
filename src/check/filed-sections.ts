import type { Parsed } from "../core/types";
import { plural } from "../lib/format";

/** What the robot put under each heading: the part of a CV a recruiter's search sees. */
export function filedSections(parsed: Parsed): { name: string; count: string; n: number; items: string[] }[] {
	const contact = [parsed.name, ...parsed.emails, ...parsed.phones, ...parsed.links].filter((x): x is string => Boolean(x));
	const section = (kind: string) => parsed.sections.filter((s) => s.kind === kind).flatMap((s) => s.lines);
	const summary = section("summary");
	const certs = section("certifications");
	return [
		{ name: "Contact", count: plural(contact.length, "item"), n: contact.length, items: contact },
		{ name: "Summary", count: String(summary.length ? 1 : 0), n: summary.length ? 1 : 0, items: summary.length ? [summary.join(" ")] : [] },
		{
			name: "Experience",
			count: plural(parsed.experience.length, "job"),
			n: parsed.experience.length,
			items: parsed.experience.map((e) => [e.title, e.detail, e.dates].filter(Boolean).join(" · ")),
		},
		{ name: "Education", count: String(parsed.education.length), n: parsed.education.length, items: parsed.education },
		{ name: "Skills", count: String(parsed.skills.length), n: parsed.skills.length, items: parsed.skills },
		{ name: "Certificates", count: String(certs.length), n: certs.length, items: certs },
	];
}
