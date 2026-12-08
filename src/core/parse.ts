import type { Entry, Line, Parsed, Section, SectionKind } from "./types";

const HEADINGS: Record<Exclude<SectionKind, "unknown">, string[]> = {
	summary: [
		"summary",
		"professional summary",
		"career summary",
		"executive summary",
		"profile",
		"professional profile",
		"career profile",
		"about",
		"about me",
		"objective",
		"career objective",
		"personal statement",
	],
	experience: [
		"experience",
		"work experience",
		"professional experience",
		"relevant experience",
		"employment",
		"employment history",
		"work history",
		"career history",
		"professional background",
		"experience and leadership",
	],
	education: [
		"education",
		"education and training",
		"academic background",
		"academic qualifications",
		"educational background",
		"educational qualifications",
		"qualifications",
	],
	skills: [
		"skills",
		"technical skills",
		"key skills",
		"core skills",
		"core competencies",
		"competencies",
		"skills and tools",
		"tools",
		"technologies",
		"tech stack",
		"skills and competencies",
		"skills and abilities",
	],
	projects: ["projects", "personal projects", "selected projects", "key projects", "side projects"],
	certifications: [
		"certifications",
		"certificates",
		"licenses and certifications",
		"certifications and licenses",
		"courses",
		"training",
		"professional development",
	],
	awards: ["awards", "honors", "honours", "achievements", "awards and honors", "awards and achievements"],
	volunteering: ["volunteering", "volunteer experience", "volunteer work", "leadership", "community"],
	languages: ["languages"],
	interests: ["interests", "hobbies", "hobbies and interests"],
	references: ["references", "referees"],
	publications: ["publications", "research"],
	personal: ["personal details", "personal information", "personal data", "bio data", "biodata", "bio-data"],
};

const LOOKUP = new Map<string, SectionKind>();
for (const [kind, names] of Object.entries(HEADINGS)) {
	for (const n of names) LOOKUP.set(n, kind as SectionKind);
}

export function normalizeHeading(text: string): string {
	return text
		.toLowerCase()
		.replace(/&/g, " and ")
		.replace(/[^a-z\s-]/g, " ")
		.replace(/-/g, "")
		.replace(/\s+/g, " ")
		.trim();
}

export function headingKind(text: string): SectionKind | null {
	if (text.length > 45) return null;
	return LOOKUP.get(normalizeHeading(text)) ?? null;
}

const MONTH =
	"(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
const DATE = `(?:${MONTH}\\s*,?\\s*\\d{4}|\\d{1,2}\\s*[/.]\\s*\\d{4}|(?:19|20)\\d{2})`;
const END = `(?:${DATE}|present|current|now|date|till date|to date|ongoing)`;
export const DATE_RANGE = new RegExp(`${DATE}\\s*(?:[-–—~]|to|until)\\s*${END}`, "i");
const SINGLE_DATE = new RegExp(DATE, "i");

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[A-Z]{2,}/gi;
const PHONE = /\+?\(?\d[\d\s().-]{8,}\d/g;
const URL_RE =
	/\b(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/[^\s,;|]+|github\.com\/[^\s,;|]+|[a-z0-9-]+\.(?:com|io|dev|me|org|net|ng|co|app|xyz|site|tech)(?:\/[^\s,;|]*)?)/gi;

export function findEmails(text: string): string[] {
	return unique(text.match(EMAIL) ?? []);
}

export function findPhones(text: string): string[] {
	const out: string[] = [];
	for (const m of text.match(PHONE) ?? []) {
		const digits = m.replace(/\D/g, "");
		if (digits.length < 10 || digits.length > 15) continue;
		if (/^\s*(?:19|20)\d{2}\s*[-–]\s*(?:19|20)\d{2}\s*$/.test(m)) continue;
		out.push(m.trim());
	}
	return unique(out);
}

export function findLinks(text: string): string[] {
	const withoutEmails = text.replace(EMAIL, " ");
	return unique((withoutEmails.match(URL_RE) ?? []).map((u) => u.replace(/[.)]+$/, "")));
}

function unique<T>(xs: T[]): T[] {
	return [...new Set(xs)];
}

function isCaps(text: string): boolean {
	const letters = text.replace(/[^A-Za-z]/g, "");
	return letters.length >= 3 && letters === letters.toUpperCase();
}

function median(xs: number[]): number {
	if (!xs.length) return 0;
	const s = [...xs].sort((a, b) => a - b);
	return s[Math.floor(s.length / 2)];
}

/** The font size most of the text is set in. */
function bodySize(lines: Line[]): number {
	const sizes: number[] = [];
	for (const l of lines) {
		const weight = Math.min(Math.ceil(l.text.length / 20), 10);
		for (let i = 0; i < weight; i++) sizes.push(Math.round(l.fontSize * 2) / 2);
	}
	return median(sizes) || 11;
}

interface Style {
	caps: boolean;
	size: number;
	bold: boolean;
}

function styleOf(l: Line): Style {
	return { caps: isCaps(l.text), size: Math.round(l.fontSize * 2) / 2, bold: l.bold };
}

function looksLikeHeadingText(text: string): boolean {
	const words = text.split(/\s+/).filter(Boolean);
	return (
		words.length >= 1 &&
		words.length <= 5 &&
		text.length <= 40 &&
		!/\d/.test(text) &&
		!/[@.,;|]$/.test(text) &&
		!/@|https?:|www\./.test(text)
	);
}

export function parse(lines: Line[]): Parsed {
	const body = bodySize(lines);
	const all = lines.map((l) => l.text).join("\n");

	// Recognised headings tell us what this document's heading style looks like.
	const known = lines.map((l) => (looksLikeHeadingText(l.text.replace(/:$/, "")) ? headingKind(l.text) : null));
	const knownStyles = lines.filter((_, i) => known[i]).map(styleOf);
	const signature = knownStyles.length >= 2 ? knownStyles[0] : null;

	const isUnknownHeading = (l: Line, i: number): boolean => {
		if (i < 2 || !looksLikeHeadingText(l.text)) return false;
		const s = styleOf(l);
		if (signature) {
			return (
				s.caps === signature.caps &&
				Math.abs(s.size - signature.size) <= 0.5 &&
				s.bold === signature.bold &&
				(s.caps || s.size > body * 1.1 || l.headingStyle === true)
			);
		}
		return l.headingStyle === true || (s.caps && s.size >= body) || s.size >= body * 1.3;
	};

	const sections: Section[] = [];
	let current: Section | null = null;
	lines.forEach((l, i) => {
		const kind = known[i] ?? (isUnknownHeading(l, i) ? "unknown" : null);
		const number = l.source ?? i + 1;
		if (kind) {
			current = { kind, heading: l.text.trim().replace(/:$/, ""), headingLine: number, lines: [], lineNumbers: [] };
			sections.push(current);
		} else if (current) {
			current.lines.push(l.text);
			current.lineNumbers.push(number);
		}
	});

	return {
		name: findName(lines),
		emails: findEmails(all),
		phones: findPhones(all),
		links: findLinks(all),
		sections,
		experience: parseExperience(sections.filter((s) => s.kind === "experience").flatMap((s) => s.lines)),
		education: parseEducation(sections.filter((s) => s.kind === "education").flatMap((s) => s.lines)),
		skills: parseSkills(sections.filter((s) => s.kind === "skills").flatMap((s) => s.lines)),
		bodySize: body,
	};
}

function findName(lines: Line[]): string | null {
	const top = lines.slice(0, 6).filter((l) => l.page === 1 || l.page === undefined);
	if (!top.length) return null;
	const biggest = [...top].sort((a, b) => b.fontSize - a.fontSize)[0];
	const candidates = [biggest, ...top];
	for (const l of candidates) {
		const t = l.text.trim();
		const words = t.split(/\s+/);
		if (words.length >= 2 && words.length <= 5 && /^[\p{L}'’.\- ]+$/u.test(t) && !headingKind(t)) return t;
	}
	return null;
}

const BULLET = /^[•●▪◦▸►‣∙·\-–*]\s*/;

/** A line that could be a job title or company: not a bullet, not a sentence fragment. */
function titleLike(s: string): boolean {
	return Boolean(s) && s.length < 70 && /^[\p{Lu}0-9]/u.test(s) && !BULLET.test(s) && !DATE_RANGE.test(s) && !/[.;,]$/.test(s);
}

export function parseExperience(lines: string[]): Entry[] {
	const entries: Entry[] = [];
	lines.forEach((line, i) => {
		const m = line.match(DATE_RANGE);
		if (!m) return;
		const rest = line
			.replace(m[0], " ")
			.replace(/[|,–—-]\s*$/, "")
			.replace(/^\s*[|,–—-]/, "")
			.replace(/\s+/g, " ")
			.trim();
		const prev = lines[i - 1]?.trim() ?? "";
		const next = lines[i + 1]?.trim() ?? "";
		const prevUsed = entries.some((e) => e.detail === prev || e.title === prev);
		const prevOk = titleLike(prev) && !prevUsed;
		const title = rest || (prevOk ? prev : "");
		const detail = rest && prevOk ? prev : !rest && titleLike(next) && next.length < 50 ? next : "";
		entries.push({ dates: m[0].trim(), title, detail, index: i });
	});
	return entries;
}

const DEGREE =
	/\b(?:b\.?\s?sc|b\.?\s?eng|b\.?\s?tech|b\.?\s?a\b|ba\b|bs\b|m\.?\s?sc|m\.?\s?eng|mba|ph\.?\s?d|m\.?\s?a\b|ms\b|hnd|ond|nce|llb|bachelor|master|doctorate|diploma|degree|associate|ssce|waec|neco|gce|a-levels?|o-levels?)\b/i;
const SCHOOL = /\b(?:university|polytechnic|college|institute|school|academy)\b/i;

export function parseEducation(lines: string[]): string[] {
	return lines
		.map((l) => l.replace(BULLET, "").trim())
		.filter((l) => DEGREE.test(l) || SCHOOL.test(l))
		.slice(0, 8);
}

export function parseSkills(lines: string[]): string[] {
	const out: string[] = [];
	for (const raw of lines) {
		const line = raw.replace(BULLET, "").replace(/^[^:]{2,30}:\s*/, "");
		for (const part of line.split(/[,•|·;●▪◦▸►]|\s{2,}/)) {
			const s = part.replace(BULLET, "").trim();
			if (s.length >= 1 && s.length <= 40 && !SINGLE_DATE.test(s)) out.push(s);
		}
	}
	return unique(out).slice(0, 60);
}
