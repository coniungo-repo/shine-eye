import { type Draft, datesOf, linesOf, linksOf, pointsOf, type SectionKey, skillsOf } from "./draft";

export type Block =
	| { kind: "entry"; title: string; dates: string; points: string[] }
	| { kind: "text"; text: string }
	| { kind: "lines"; items: string[] };

export interface PlainSection {
	key: SectionKey | "personal";
	title: string;
	blocks: Block[];
}

/** The one layout: name, a contact line, then standard headings in order. */
export interface Plain {
	name: string;
	contact: string[];
	sections: PlainSection[];
}

export function toPlain(d: Draft): Plain {
	const sections: PlainSection[] = [];
	if (d.summary.trim()) sections.push({ key: "summary", title: "Summary", blocks: [{ kind: "text", text: d.summary.trim() }] });

	const jobs = d.jobs.filter((j) => j.title.trim() || j.employer.trim() || j.points.trim());
	if (jobs.length) {
		sections.push({
			key: "experience",
			title: "Experience",
			blocks: jobs.map((j) => ({
				kind: "entry",
				title: [j.title, j.employer, j.town].map((s) => s.trim()).filter(Boolean).join(", "),
				dates: datesOf(j.start, j.end, j.current),
				points: pointsOf(j),
			})),
		});
	}

	const schools = d.schools.filter((s) => s.course.trim() || s.school.trim());
	if (schools.length) {
		sections.push({
			key: "education",
			title: "Education",
			blocks: schools.map((s) => ({
				kind: "entry",
				title: [s.course, s.school].map((x) => x.trim()).filter(Boolean).join(", "),
				dates: datesOf(s.start, s.end, false),
				points: [],
			})),
		});
	}

	const skills = skillsOf(d);
	if (skills.length) sections.push({ key: "skills", title: "Skills", blocks: [{ kind: "text", text: skills.join(", ") }] });

	const certs = linesOf(d.certificates);
	if (certs.length) sections.push({ key: "certificates", title: "Certificates", blocks: [{ kind: "lines", items: certs }] });

	const personal = linesOf(d.personal);
	if (d.includePersonal && personal.length) {
		sections.push({ key: "personal", title: "Personal details", blocks: [{ kind: "lines", items: personal }] });
	}

	return {
		name: d.name.trim() || "Your name",
		contact: [d.email, d.phone, d.town, ...linksOf(d)].map((s) => s.trim()).filter(Boolean),
		sections,
	};
}

/** "chidi-okeke-cv" from "Chidi Okeke". */
export function fileBase(d: Draft): string {
	const slug = d.name
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
	return `${slug || "my"}-cv`;
}

/**
 * Roughly how many A4 pages the PDF takes: 10.5pt Helvetica, 14.7pt lines,
 * about 90 characters to a line and 50 lines to a page.
 */
export function estimatePages(plain: Plain): number {
	const wrap = (text: string, width = 90) => Math.max(1, Math.ceil(text.length / width));
	let lines = 2 + wrap(plain.contact.join(" · "));
	for (const s of plain.sections) {
		lines += 2.2;
		for (const b of s.blocks) {
			if (b.kind === "text") lines += wrap(b.text);
			else if (b.kind === "lines") lines += b.items.reduce((n, it) => n + wrap(it), 0);
			else lines += wrap(`${b.title}    ${b.dates}`) + b.points.reduce((n, p) => n + wrap(p, 86), 0) + 0.5;
		}
	}
	return Math.max(1, Math.ceil(lines / 50));
}
