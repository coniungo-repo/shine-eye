import { withCountryCode } from "../core/checks";
import { DATE_RANGE, findEmails, findPhones, parse, parseExperience } from "../core/parse";
import type { Line, Report, Section, Target } from "../core/types";

export type SectionKey = "contact" | "summary" | "experience" | "education" | "skills" | "certificates";

export const SECTIONS: { key: SectionKey; name: string }[] = [
	{ key: "contact", name: "Contact" },
	{ key: "summary", name: "Summary" },
	{ key: "experience", name: "Experience" },
	{ key: "education", name: "Education" },
	{ key: "skills", name: "Skills" },
	{ key: "certificates", name: "Certificates" },
];

export interface Job {
	id: string;
	title: string;
	employer: string;
	town: string;
	start: string;
	end: string;
	current: boolean;
	/** One point per line. */
	points: string;
	/** The robot's line numbers each part came from. */
	from?: { title?: number; employer?: number; points?: number[] };
}

export interface School {
	id: string;
	course: string;
	school: string;
	start: string;
	end: string;
	from?: number[];
}

export interface Draft {
	version: 1;
	/** The file this was filled from, if any. */
	source?: { fileName: string; target: Target };
	target: Target;
	name: string;
	email: string;
	phone: string;
	town: string;
	/** One per line. */
	links: string;
	summary: string;
	jobs: Job[];
	schools: School[];
	skills: string;
	certificates: string;
	/** Personal details from the old CV, left out unless put back. */
	personal: string;
	includePersonal: boolean;
	/** What we left out, in plain words, like "photo" or "date of birth". */
	leftOut: string[];
	/** Sections the robot lost that we found by reading the page the way a person does. */
	recovered: SectionKey[];
	/** Robot line numbers per section, shown as "from line 13". */
	from: Partial<Record<SectionKey | "name" | "email" | "phone" | "town" | "links", number[]>>;
	checked: SectionKey[];
}

let counter = 0;
export const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function emptyJob(): Job {
	return { id: newId(), title: "", employer: "", town: "", start: "", end: "", current: false, points: "" };
}

export function emptySchool(): School {
	return { id: newId(), course: "", school: "", start: "", end: "" };
}

export function emptyDraft(target: Target = "abroad"): Draft {
	return {
		version: 1,
		target,
		name: "",
		email: "",
		phone: "",
		town: "",
		links: "",
		summary: "",
		jobs: [emptyJob()],
		schools: [emptySchool()],
		skills: "",
		certificates: "",
		personal: "",
		includePersonal: false,
		leftOut: [],
		recovered: [],
		from: {},
		checked: [],
	};
}

const BULLET = /^\s*[•●▪◦▸►‣∙·\-–—*]\s*/;
const TOWNS =
	/\b(Lagos|Abuja|Port Harcourt|Ibadan|Kano|Enugu|Benin City|Kaduna|Owerri|Abeokuta|Jos|Ilorin|Uyo|Calabar|Warri|Akure|Onitsha|Asaba|Ikeja|Lekki|Yaba|Accra|Nairobi|London|Manchester|Toronto|Remote)\b(?:,\s*(?:Nigeria|Ghana|Kenya|UK|United Kingdom|Canada|[A-Z][a-z]+ State))?/;
const ROLE =
	/\b(officer|manager|engineer|designer|developer|analyst|accountant|associate|assistant|intern|trainee|lead|head|director|consultant|specialist|executive|coordinator|administrator|nurse|teacher|lecturer|scientist|architect|writer|editor|marketer|representative|supervisor|technician|auditor|cashier|clerk|secretary|founder|ceo|cto|cfo|president|partner|researcher|pharmacist|doctor|lawyer|counsel|banker|agent|planner|producer|strategist|owner|volunteer)s?\b/i;
const PERSONAL =
	/\b(?:date of birth|d\.?o\.?b\.?|born on|marital status|state of origin|l\.g\.a|lga|local government area|religion|gender|sex\s*[:-]|next of kin|nationality|nin\b|bvn\b)/i;
const PRESENT = /^(present|current|now|date|till date|to date|ongoing)$/i;

function clean(s: string): string {
	return s.replace(BULLET, "").replace(/\s+/g, " ").trim();
}

function splitDates(range: string): { start: string; end: string; current: boolean } {
	const [a = "", b = ""] = range.split(/\s*(?:[-–—~]|\bto\b|\buntil\b)\s*/i);
	const end = b.trim();
	return { start: a.trim(), end: PRESENT.test(end) ? "" : end, current: PRESENT.test(end) };
}

function splitTown(s: string): { name: string; town: string } {
	const m = s.match(/,\s*([^,]+)$/);
	if (m?.[1] && TOWNS.test(m[1])) return { name: s.slice(0, m.index).trim(), town: m[1].trim() };
	return { name: s, town: "" };
}

const SEPARATOR = /,\s+|\s+at\s+|\s+\|\s+|\s+[–—-]\s+/;

/** Jobs from an Experience section, keeping the robot's line number for each part. */
export function jobsFrom(section: Section): Job[] {
	const lines = section.lines;
	const nums = section.lineNumbers;
	// A date line that already names the role and the employer doesn't need the line above it:
	// that line is the last point of the job before.
	const entries = parseExperience(lines).map((e) => {
		const prev = lines[e.index - 1]?.trim() ?? "";
		const usesPrev = Boolean(prev) && (e.title === prev || e.detail === prev) && !(e.detail === prev && SEPARATOR.test(e.title));
		return { ...e, detail: e.detail === prev && !usesPrev ? "" : e.detail, usesPrev };
	});
	return entries.map((e, k) => {
		const i = e.index;
		const nextEntry = entries[k + 1];
		const end = nextEntry ? nextEntry.index - (nextEntry.usesPrev ? 1 : 0) : lines.length;
		const pointIdx: number[] = [];
		for (let j = i + 1; j < end; j++) {
			const t = lines[j]?.trim() ?? "";
			if (t && t !== e.title && t !== e.detail) pointIdx.push(j);
		}

		let title = e.title;
		let employer = e.detail;
		let titleLine = nums[i];
		let employerLine = e.detail ? (e.usesPrev ? nums[i - 1] : nums[i + 1]) : nums[i];
		if (e.detail && !ROLE.test(e.title) && ROLE.test(e.detail)) {
			[title, employer] = [e.detail, e.title];
			[titleLine, employerLine] = [employerLine, titleLine];
		} else if (!e.detail) {
			const parts = e.title.split(SEPARATOR).filter(Boolean);
			title = parts[0] ?? "";
			employer = parts.slice(1).join(", ");
		}
		const { name, town } = splitTown(employer.replace(/[|,–—-]\s*$/, "").trim());
		const from: Job["from"] = { points: pointIdx.map((j) => nums[j] ?? 0) };
		if (titleLine) from.title = titleLine;
		if (employerLine) from.employer = employerLine;
		return {
			id: newId(),
			title: title.replace(/[,|]\s*$/, "").trim(),
			employer: name,
			town,
			...splitDates(e.dates),
			points: pointIdx.map((j) => `– ${clean(lines[j] ?? "")}`).join("\n"),
			from,
		};
	});
}

const DEGREE =
	/\b(?:b\.?\s?sc|b\.?\s?eng|b\.?\s?tech|b\.?\s?a\b|m\.?\s?sc|m\.?\s?eng|mba|ph\.?\s?d|m\.?\s?a\b|hnd|ond|nce|llb|bachelor|master|doctorate|diploma|degree|associate degree|ssce|waec|neco|a-levels?)/i;
const SCHOOL = /\b(?:university|polytechnic|college|institute|school|academy)\b/i;
const YEARS = /(?:19|20)\d{2}(?:\s*[-–—]\s*(?:(?:19|20)\d{2}|present|now))?/i;

/** Schools from an Education section. A course on one line and its school on the next become one entry. */
export function schoolsFrom(section: Section): School[] {
	const out: School[] = [];
	section.lines.forEach((raw, i) => {
		const line = clean(raw);
		if (!DEGREE.test(line) && !SCHOOL.test(line)) {
			const lastSchool = out[out.length - 1];
			const years = line.match(DATE_RANGE)?.[0] ?? line.match(YEARS)?.[0];
			if (lastSchool && years && !lastSchool.start) Object.assign(lastSchool, splitDates(years));
			return;
		}
		const years = line.match(DATE_RANGE)?.[0] ?? line.match(YEARS)?.[0] ?? "";
		const rest = line.replace(years, "").replace(/[,|–—-]\s*$/, "").trim();
		const parts = rest.split(/,\s+|\s+\|\s+|\s+[–—-]\s+/).filter(Boolean);
		// "B.Sc Computer Science, University of Nigeria, Nsukka": the course comes before the school, the town after it.
		const at = parts.findIndex((p) => SCHOOL.test(p));
		const school = at >= 0 ? parts.slice(at).join(", ") : "";
		const course = (at >= 0 ? parts.slice(0, at) : parts).join(", ");
		const { start, end } = years ? splitDates(years) : { start: "", end: "" };
		const n = section.lineNumbers[i] ?? 0;
		const prev = out[out.length - 1];
		if (prev && !prev.school && school && !course) {
			prev.school = school;
			prev.from = [...(prev.from ?? []), n];
			if (!prev.start) Object.assign(prev, { start, end });
			return;
		}
		out.push({ id: newId(), course, school, start, end: end || (years && !years.match(/[-–—]/) ? "" : end), from: [n] });
	});
	return out;
}

/**
 * Fill a draft from what was read. Uses the lines in a person's reading order,
 * so sections the robot lost to columns come back.
 */
/** Headings the robot doesn't know, matched to the section they most likely are. */
function guessKinds(sections: Section[]): Section[] {
	const has = (k: string) => sections.some((s) => s.kind === k);
	let summaryTaken = has("summary");
	let experienceTaken = has("experience");
	return sections.map((s, i) => {
		if (s.kind !== "unknown") return s;
		const dated = s.lines.filter((l) => DATE_RANGE.test(l)).length;
		if (!experienceTaken && dated >= 1) {
			experienceTaken = true;
			return { ...s, kind: "experience" };
		}
		const prose = s.lines.length > 0 && s.lines.join(" ").length / s.lines.length > 40;
		if (!summaryTaken && !dated && (/story|about|profile|bio|who i am|introduc|overview|objective/i.test(s.heading) || (i <= 1 && prose))) {
			summaryTaken = true;
			return { ...s, kind: "summary" };
		}
		return s;
	});
}

export function draftFrom({
	human,
	robotKinds,
	robotName,
	report,
	fileName,
	target,
}: {
	human: Line[];
	robotKinds: string[];
	/** The name as the robot read it, top of the page first. */
	robotName?: string | null;
	report: Report;
	fileName: string;
	target: Target;
}): Draft {
	const first = parse(human);
	const sections = guessKinds(first.sections);
	const parsed = { ...first, sections, name: robotName ?? first.name, skills: first.skills };
	const d = emptyDraft(target);
	d.source = { fileName, target };
	const top = human.slice(0, 8);
	const lineOf = (needle: string) => {
		const l = human.find((x) => x.text.includes(needle));
		return l ? [l.source ?? human.indexOf(l) + 1] : [];
	};

	d.name = parsed.name ?? "";
	if (d.name) d.from.name = lineOf(d.name);
	const email = parsed.emails[0] ?? findEmails(human.map((l) => l.text).join("\n"))[0] ?? "";
	d.email = email;
	if (email) d.from.email = lineOf(email);
	const phone = parsed.phones[0] ?? findPhones(human.map((l) => l.text).join("\n"))[0] ?? "";
	d.phone = target === "abroad" && phone && !/^\s*(?:\+|00)/.test(phone) ? (withCountryCode(phone) ?? phone) : phone;
	if (phone) d.from.phone = lineOf(phone);
	// The town is usually one piece of the contact details, like "Lekki, Lagos", near the email.
	const emailAt = email ? human.findIndex((l) => l.text.includes(email)) : -1;
	const near = emailAt >= 0 ? human.slice(Math.max(0, emailAt - 3), emailAt + 5) : [];
	town: for (const l of [...near, ...top]) {
		if (PERSONAL.test(l.text)) continue;
		for (const part of l.text.split(/\s+[·|•–]\s+|\s{2,}/)) {
			const bare = part.replace(/^[^\p{L}]+/u, "").trim();
			if (TOWNS.test(bare) && bare.length <= 40 && !/@/.test(bare)) {
				d.town = bare;
				d.from.town = [l.source ?? 0];
				break town;
			}
		}
	}
	const hidden = report.findings.find((f) => f.id === "hidden-links")?.examples ?? [];
	const links = [...new Set([...parsed.links, ...hidden.map((u) => u.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""))])];
	d.links = links.join("\n");
	if (links.length) d.from.links = links.flatMap((u) => lineOf(u.split("/")[0] ?? u));

	const of = (kind: string) => parsed.sections.filter((s) => s.kind === kind);
	const summary = of("summary");
	d.summary = summary.flatMap((s) => s.lines.map(clean)).join(" ");
	if (summary.length) d.from.summary = summary.flatMap((s) => s.lineNumbers);

	const jobs = of("experience").flatMap(jobsFrom);
	if (jobs.length) d.jobs = jobs;
	d.from.experience = of("experience").map((s) => s.headingLine);

	const schools = of("education").flatMap(schoolsFrom);
	if (schools.length) d.schools = schools;
	d.from.education = of("education").map((s) => s.headingLine);

	d.skills = parsed.skills.join(", ");
	d.from.skills = of("skills").map((s) => s.headingLine);

	const certs = of("certifications");
	d.certificates = certs.flatMap((s) => s.lines.map(clean)).filter(Boolean).join("\n");
	d.from.certificates = certs.map((s) => s.headingLine);

	const personalLines = [...new Set([...of("personal").flatMap((s) => s.lines), ...human.map((l) => l.text).filter((t) => PERSONAL.test(t))])]
		.map(clean)
		.filter(Boolean);
	d.personal = personalLines.join("\n");
	const photo = report.findings.some((f) => f.id === "photo" || f.id === "pictures");
	const refs = of("references").length > 0 || human.some((l) => /available (?:on|upon) request/i.test(l.text));
	const personalWords = [
		...new Set(
			personalLines.map((l) => {
				const m = l.match(PERSONAL)?.[0]?.toLowerCase() ?? "";
				if (/birth|d\.?o\.?b|born/.test(m)) return "date of birth";
				if (/marital/.test(m)) return "marital status";
				if (/origin|lga|l\.g\.a|local government/.test(m)) return "state of origin";
				if (/next of kin/.test(m)) return "next of kin";
				return m.replace(/\s*[:-]$/, "");
			}),
		),
	].filter(Boolean);
	d.leftOut = [...(photo ? ["photo"] : []), ...(target === "abroad" ? personalWords : []), ...(refs ? ["references line"] : [])];
	d.includePersonal = target !== "abroad" && personalLines.length > 0;

	const map: Record<string, SectionKey> = { experience: "experience", education: "education", skills: "skills", summary: "summary", certifications: "certificates" };
	d.recovered = [...new Set(parsed.sections.map((s) => s.kind))]
		.filter((k) => !robotKinds.includes(k) && map[k])
		.map((k) => map[k] as SectionKey);
	return d;
}

/** Points without their dashes or bullets, empty ones dropped. */
export function pointsOf(job: Job): string[] {
	return job.points
		.split("\n")
		.map(clean)
		.filter(Boolean);
}

export function linksOf(d: Draft): string[] {
	return d.links
		.split(/\n|,\s*/)
		.map((s) => s.trim())
		.filter(Boolean);
}

export function skillsOf(d: Draft): string[] {
	return d.skills
		.split(/,|\n|·|•/)
		.map((s) => s.trim())
		.filter(Boolean);
}

export function linesOf(text: string): string[] {
	return text
		.split("\n")
		.map(clean)
		.filter(Boolean);
}

export function datesOf(start: string, end: string, current: boolean): string {
	const e = current ? "now" : end.trim();
	if (start.trim() && e) return `${start.trim()} – ${e}`;
	return start.trim() || e;
}

/** Roughly how much of the page each section takes, for the bars beside the section list. */
export function weights(d: Draft): Record<SectionKey, number> {
	const size: Record<SectionKey, number> = {
		contact: [d.name, d.email, d.phone, d.town, d.links].join(" ").length,
		summary: d.summary.length,
		experience: d.jobs.reduce((n, j) => n + j.title.length + j.employer.length + j.points.length + 30, 0),
		education: d.schools.reduce((n, s) => n + s.course.length + s.school.length + 20, 0),
		skills: d.skills.length,
		certificates: d.certificates.length,
	};
	const most = Math.max(...Object.values(size), 1);
	return Object.fromEntries(Object.entries(size).map(([k, v]) => [k, v / most])) as Record<SectionKey, number>;
}

export function hasContent(d: Draft): boolean {
	return Boolean(d.name || d.email || d.summary || d.jobs.some((j) => j.title || j.points) || d.skills);
}

const KEY = "shine-eye:draft:v1";

export function loadDraft(): Draft | null {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return null;
		const d = JSON.parse(raw) as Draft;
		return d.version === 1 ? d : null;
	} catch {
		return null;
	}
}

export function saveDraft(d: Draft): void {
	try {
		localStorage.setItem(KEY, JSON.stringify(d));
	} catch {
		// Storage can be full or turned off. The draft still works for this visit.
	}
}

