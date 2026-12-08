import { DATE_RANGE, findEmails, findLinks, findPhones, headingKind } from "./parse";
import type { Extracted, Finding, Level, PageLayout, Parsed, Pin, Report, Row, SectionKind, Target } from "./types";

// oxlint-disable-next-line no-control-regex -- control characters are exactly what this looks for
export const JUNK = /[\u0000-\u0008\u000B\u000C\u000E-\u001F-�]/;
const JUNK_ALL = new RegExp(JUNK.source, "g");
const LIGATURE = /[ﬀ-ﬆ]/;

const PERSONAL: [string, RegExp][] = [
	["date of birth", /\b(?:date of birth|d\.?o\.?b\.?|born on|age\s*[:-]?\s*\d{2})\b/i],
	["marital status", /\bmarital status\b|\bstatus\s*[:-]\s*(?:single|married)\b/i],
	["state of origin", /\b(?:state of origin|l\.g\.a|lga|local government area)\b/i],
	["religion", /\breligion\s*[:-]/i],
	["gender", /\b(?:gender|sex)\s*[:-]/i],
	["next of kin", /\bnext of kin\b/i],
	["NIN or BVN", /\b(?:nin|bvn|national identification)\b/i],
];

const LEVEL_ORDER: Record<Level, number> = { serious: 0, worth: 1, small: 2 };

interface Placed {
	page: number;
	row: Row;
	layout: PageLayout;
}

interface Ctx {
	doc: Extracted;
	parsed: Parsed;
	target: Target;
	text: string;
	/** Row for each robot line, PDF only. Index 0 is line 1. */
	rows: Placed[];
	/** Kinds whose heading got glued to a line from the other column. */
	glued: Map<SectionKind, { line: number; heading: string }>;
	/** Unknown headings another check has already explained. */
	explained: Set<number>;
	/** The wider column, when there are two. */
	mainCol?: number;
}

interface Outcome {
	passed?: string;
	findings: Finding[];
}

type Check = (c: Ctx) => Outcome | null;

const SECTION_NAME: Record<SectionKind, string> = {
	summary: "Summary",
	experience: "Experience",
	education: "Education",
	skills: "Skills",
	projects: "Projects",
	certifications: "Certificates",
	awards: "Awards",
	volunteering: "Volunteering",
	languages: "Languages",
	interests: "Interests",
	references: "References",
	publications: "Publications",
	personal: "Personal details",
	unknown: "",
};

/** Which lost heading matters most to a recruiter's search. */
const LOST_ORDER: SectionKind[] = ["education", "skills", "summary", "certifications", "projects", "awards", "volunteering", "languages", "publications"];

const FILED_WHAT: Partial<Record<SectionKind, string>> = {
	experience: "your jobs were",
	education: "your degree was",
	skills: "your skills were",
};

function lineText(c: Ctx, n: number): string {
	return c.doc.lines[n - 1]?.text ?? "";
}

/** A pin just past the end of a line's last piece of text. */
function pinAtEnd(c: Ctx, n: number): Pin | undefined {
	const placed = c.rows[n - 1];
	if (!placed) return undefined;
	const last = placed.row.segments[placed.row.segments.length - 1];
	return { page: placed.page, x: last.x1 + 6, y: (placed.row.top + placed.row.bottom) / 2 };
}

function linesMatching(c: Ctx, re: RegExp): number[] {
	return c.doc.lines.flatMap((l, i) => (re.test(l.text) ? [i + 1] : []));
}

/** A Nigerian number written the way recruiters abroad can dial it. */
export function withCountryCode(phone: string): string | null {
	const digits = phone.replace(/\D/g, "");
	if (digits.length === 11 && digits.startsWith("0")) {
		return `+234 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
	}
	return null;
}

const columns: Check = (c) => {
	if (c.doc.docx) {
		const n = c.doc.docx.columnCount;
		if (n <= 1) return { passed: "one column", findings: [] };
		return {
			findings: [
				{
					id: "columns",
					level: "serious",
					title: `Your document is set to ${n} columns`,
					explain: "The robot reads columns out of order, so lines from one column end up in the middle of another.",
					fix: "set the layout back to one column, or use Rebuild it plain.",
					lines: [],
					where: "layout",
				},
			],
		};
	}
	const pages = c.doc.pages ?? [];
	if (!pages.some((p) => p.gutter)) return { passed: "one column", findings: [] };

	const crossing: number[] = [];
	c.rows.forEach((p, i) => {
		const cols = new Set(p.row.segments.map((s) => s.col));
		if (cols.has(0) && cols.has(1)) crossing.push(i + 1);
	});

	// A heading that shares a row with the other column never stands alone, so it isn't seen as a heading.
	for (const n of crossing) {
		const { row } = c.rows[n - 1];
		for (const s of row.segments) {
			const kind = headingKind(s.text.replace(/:$/, ""));
			if (kind && kind !== "unknown" && !c.glued.has(kind)) c.glued.set(kind, { line: n, heading: s.text.replace(/:$/, "") });
		}
	}

	const first = pages.findIndex((p) => p.gutter);
	const layout = pages[first];
	const g = layout.gutter;
	const all = layout.rows.flatMap((r) => r.segments);
	const minX = Math.min(...all.map((s) => s.x0));
	const maxX = Math.max(...all.map((s) => s.x1));
	const sidebarIsNarrow = g ? Math.min(g.x0 - minX, maxX - g.x1) < (maxX - minX) * 0.42 : false;
	const across = sidebarIsNarrow ? "the end of a sidebar line" : "a line from the other column";

	// Experience gets a finding of its own, so explain the other headings here, most useful first.
	const lost = [...c.glued.entries()]
		.filter(([k]) => LOST_ORDER.includes(k))
		.sort((a, b) => LOST_ORDER.indexOf(a[0]) - LOST_ORDER.indexOf(b[0]));
	if (g) c.mainCol = g.x0 - minX < maxX - g.x1 ? 1 : 0;
	let explain = sidebarIsNarrow
		? "The robot reads straight across the page, so every sidebar line runs into the line beside it."
		: "The robot reads straight across the page, so lines from your two columns get stitched together.";
	const [head, ...rest] = lost;
	if (head) {
		const [kind, at] = head;
		const name = SECTION_NAME[kind] || at.heading;
		explain += ` On line ${at.line} your ${name} heading got glued to ${across}, so ${FILED_WHAT[kind] ?? "what's under it was"} never filed under ${name}.`;
		for (const [k, more] of rest) explain += ` The same happened to ${SECTION_NAME[k] || more.heading} on line ${more.line}.`;
	}

	const onPage = crossing.filter((n) => c.rows[n - 1]?.page === first + 1);
	const evidenceLine = head?.[1].line ?? crossing[0];
	return {
		findings: [
			{
				id: "columns",
				level: "serious",
				title: "Two columns got stitched together",
				explain,
				fix: sidebarIsNarrow
					? "use one column. Rebuild it plain does this for you, or move your sidebar's contact details and skills to the top, under your name."
					: "use one column. Rebuild it plain does this for you.",
				lines: crossing,
				...(head ? { lost: SECTION_NAME[head[0]] || head[1].heading } : {}),
				...(evidenceLine
					? { evidence: { line: evidenceLine, text: lineText(c, evidenceLine), ...(head ? { mark: head[1].heading } : {}) } }
					: {}),
				...(g ? { pin: { page: first + 1, x: (g.x0 + g.x1) / 2, y: gapNear(c, onPage) } } : {}),
			},
		],
	};
};

/** The middle of the widest gap between rows near the middle of these lines, so a pin sits between them. */
function gapNear(c: Ctx, lines: number[]): number {
	const rows = lines.map((n) => c.rows[n - 1].row);
	if (!rows.length) return 0;
	if (rows.length === 1) return rows[0].bottom + 10;
	const mid = (rows[0].top + rows[rows.length - 1].bottom) / 2;
	let best = { y: rows[rows.length - 1].bottom + 10, score: -Infinity };
	for (let i = 1; i < rows.length; i++) {
		const gap = rows[i].top - rows[i - 1].bottom;
		const y = (rows[i].top + rows[i - 1].bottom) / 2;
		const score = gap - Math.abs(y - mid) * 0.05;
		if (score > best.score) best = { y, score };
	}
	return best.y;
}

const textBoxes: Check = (c) => {
	if (!c.doc.docx) return null;
	const n = c.doc.docx.textBoxCount;
	if (!n) return { passed: "no text boxes", findings: [] };
	return {
		findings: [
			{
				id: "text-boxes",
				level: "serious",
				title: `${n === 1 ? "Some text is" : `${n} pieces of text are`} inside text boxes`,
				explain: "The robot often skips text boxes completely, so whatever is in them goes missing.",
				fix: "move that text into normal paragraphs, or use Rebuild it plain.",
				lines: [],
				where: "text boxes",
			},
		],
	};
};

const tables: Check = (c) => {
	if (!c.doc.docx) return null;
	const n = c.doc.docx.tableCount;
	if (!n) return { passed: "no tables", findings: [] };
	return {
		findings: [
			{
				id: "tables",
				level: "worth",
				title: n === 1 ? "Your layout uses a table" : `Your layout uses ${n} tables`,
				explain: "Some robots read table cells out of order, or skip them.",
				fix: "if the table is only there to line things up, replace it with plain paragraphs.",
				lines: [],
				where: "tables",
			},
		],
	};
};

const headerFooter: Check = (c) => {
	if (!c.doc.docx) return null;
	const inHeader = [...c.doc.docx.headerText, ...c.doc.docx.footerText].join(" ").trim();
	if (!inHeader) return { passed: "nothing hidden in the header", findings: [] };
	const contact = findEmails(inHeader).length > 0 || findPhones(inHeader).length > 0;
	return {
		findings: [
			{
				id: "header-footer",
				level: contact ? "serious" : "small",
				title: contact ? "Your contact details are in the page header" : "Some text is in the page header or footer",
				explain: contact
					? "Many robots ignore Word's page header and footer, so they can't see how to reach you."
					: "Many robots ignore Word's page header and footer, so this text is invisible to them.",
				fix: "move it into the body of the document.",
				lines: [],
				where: "header",
				examples: [inHeader.slice(0, 120)],
			},
		],
	};
};

const junk: Check = (c) => {
	const junkLines = linesMatching(c, JUNK);
	if (junkLines.length) {
		const first = junkLines[0];
		const shown = lineText(c, first).replace(JUNK_ALL, "�");
		return {
			findings: [
				{
					id: "junk",
					level: "worth",
					title: "Icons came through as junk characters",
					explain:
						"Icons from icon fonts and fancy bullets turn into characters the robot can't read, so labels like “Email” and “Phone” become junk.",
					fix: "use plain words like “Email:” and simple bullets like • or –.",
					lines: junkLines,
					evidence: { line: first, text: shown, mark: "�" },
					pin: pinAtEnd(c, first),
				},
			],
		};
	}
	const ligLines = linesMatching(c, LIGATURE);
	if (ligLines.length) {
		return {
			findings: [
				{
					id: "ligatures",
					level: "small",
					title: "Some letters are joined into one character",
					explain: "Pairs like “fi” and “fl” were saved as single characters, so a search for “finance” can miss “ﬁnance”.",
					fix: "turn off ligatures in your design app, or export the PDF from another app.",
					lines: ligLines,
					pin: pinAtEnd(c, ligLines[0]),
				},
			],
		};
	}
	return { passed: "no junk characters", findings: [] };
};

const contact: Check = (c) => {
	const findings: Finding[] = [];
	if (!c.parsed.emails.length) {
		findings.push({
			id: "no-email",
			level: "serious",
			title: "The robot can't find your email",
			explain: "Without an email written in plain text, a recruiter has no way to reach you.",
			fix: "write your email near the top in plain text, not inside an icon, a picture or the page header.",
			lines: [],
			where: "top",
		});
	}
	if (!c.parsed.phones.length) {
		findings.push({
			id: "no-phone",
			level: "worth",
			title: "The robot can't find a phone number",
			explain: "Recruiters often call before they email.",
			fix:
				c.target === "abroad"
					? "add your number with the country code, like +234 803 000 0000."
					: "add your phone number near the top.",
			lines: [],
			where: "top",
		});
	}
	return findings.length ? { findings } : { passed: "email and phone found", findings: [] };
};

const countryCode: Check = (c) => {
	if (c.target !== "abroad" || !c.parsed.phones.length) return null;
	const phone = c.parsed.phones[0];
	const better = /^\s*(?:\+|00)/.test(phone) ? null : withCountryCode(phone);
	if (!better) return { passed: "phone number with country code", findings: [] };
	const line = c.doc.lines.findIndex((l) => l.text.includes(phone)) + 1;
	return {
		findings: [
			{
				id: "country-code",
				level: "small",
				title: "Your phone number has no country code",
				explain: "Recruiters in the UK, US and Canada will dial it from abroad.",
				fix: `write it as ${better}.`,
				lines: line ? [line] : [],
				evidence: line ? { line, text: lineText(c, line), mark: phone } : undefined,
				pin: line ? pinAtEnd(c, line) : undefined,
			},
		],
	};
};

const links: Check = (c) => {
	const lower = c.text.toLowerCase();
	const placed = (c.doc.pages ?? []).flatMap((p, i) => p.links.map((l) => ({ ...l, page: i + 1 })));
	const all = [...placed, ...(c.doc.docx?.hyperlinks ?? []).map((url) => ({ url, page: 0, x0: 0, y0: 0, x1: 0, y1: 0 }))];
	const hidden = all
		.filter((l) => /^https?:/i.test(l.url))
		.filter((l) => {
			const bare = l.url
				.replace(/^https?:\/\/(www\.)?/i, "")
				.replace(/\/$/, "")
				.toLowerCase();
			return !lower.includes(bare.split("?")[0]);
		});
	if (!hidden.length) {
		return { passed: findLinks(c.text).length ? "links written out" : "no hidden links", findings: [] };
	}
	const urls = [...new Set(hidden.map((l) => l.url))];
	const linkedin = urls.find((u) => /linkedin\.com/i.test(u));
	const first = hidden.find((l) => l.page > 0);
	const lines = first
		? c.rows.flatMap((p, i) =>
				p.page === first.page && p.row.bottom >= first.y0 && p.row.top <= first.y1 ? [i + 1] : [],
			)
		: [];
	return {
		findings: [
			{
				id: "hidden-links",
				level: "worth",
				title:
					linkedin && urls.length === 1
						? "Your LinkedIn address is hidden behind a word"
						: urls.length === 1
							? "A link is hidden behind a word"
							: `${urls.length} links are hidden behind words`,
				explain: linkedin
					? "The robot reads the words you see, not the link behind them. It sees “LinkedIn” but never your address."
					: "The robot reads the words you see, not the link behind them, so the address is lost.",
				fix: linkedin
					? "write the address itself, like linkedin.com/in/your-name."
					: "write each address out in full, like yourname.com.",
				lines,
				examples: urls.slice(0, 4),
				pin: first ? { page: first.page, x: first.x1 + 6, y: (first.y0 + first.y1) / 2 } : undefined,
			},
		],
	};
};

const headings: Check = (c) => {
	const findings: Finding[] = [];
	const kinds = new Set(c.parsed.sections.map((s) => s.kind));
	const unknown = c.parsed.sections.filter((s) => s.kind === "unknown");
	const pick = (test: (lines: string[]) => boolean) => {
		const s = unknown.find((u) => !c.explained.has(u.headingLine) && test(u.lines));
		if (s) c.explained.add(s.headingLine);
		return s;
	};

	/** The heading's own words, without the sidebar line it got glued to. */
	const ownWords = (line: number, heading: string): { name: string; glued: boolean } => {
		const placed = c.rows[line - 1];
		const cols = new Set(placed?.row.segments.map((s) => s.col));
		if (!placed || !cols.has(0) || !cols.has(1) || c.mainCol === undefined) return { name: heading, glued: false };
		const own = placed.row.segments.filter((s) => s.col === c.mainCol).map((s) => s.text).join(" ");
		return { name: own || heading, glued: true };
	};

	if (!kinds.has("experience")) {
		const odd = pick((ls) => ls.some((l) => DATE_RANGE.test(l)));
		const glued = c.glued.get("experience");
		if (odd) {
			const own = ownWords(odd.headingLine, odd.heading);
			findings.push({
				id: "missing-experience",
				level: "serious",
				title: "The robot can't find your Experience section",
				explain: own.glued
					? `Your jobs sit under “${own.name}”, a heading the robot doesn't know, and it got glued to a line from your sidebar. So your jobs weren't filed as experience.`
					: `Your jobs sit under “${own.name}”, a heading the robot doesn't know, so they weren't filed as experience.`,
				fix: own.glued ? "call it “Experience”, and use one column. Rebuild it plain does both for you." : "call it “Experience” or “Work experience”.",
				lines: [odd.headingLine],
				evidence: { line: odd.headingLine, text: lineText(c, odd.headingLine), mark: own.name },
				pin: pinAtEnd(c, odd.headingLine),
			});
		} else if (glued) {
			findings.push({
				id: "missing-experience",
				level: "serious",
				title: "The robot can't find your Experience section",
				explain: `On line ${glued.line} your ${glued.heading} heading shares a line with the other column, so the robot never saw it as a heading and your jobs weren't filed as experience.`,
				fix: "use one column. Rebuild it plain does this for you.",
				lines: [glued.line],
				evidence: { line: glued.line, text: lineText(c, glued.line), mark: glued.heading },
				pin: pinAtEnd(c, glued.line),
				cause: "columns",
			});
		} else {
			findings.push({
				id: "missing-experience",
				level: "serious",
				title: "The robot can't find your Experience section",
				explain: "There's no heading it knows, like “Experience” or “Work experience”, so your jobs weren't filed.",
				fix: "put a plain “Experience” heading on its own line above your jobs.",
				lines: [],
			});
		}
	}

	if (!kinds.has("education") && !c.glued.has("education")) {
		const odd = pick((ls) =>
			ls.some((l) => /\b(?:university|polytechnic|college|school|b\.?\s?sc|bachelor|master|hnd|degree)\b/i.test(l)),
		);
		findings.push({
			id: "missing-education",
			level: "worth",
			title: "The robot can't find your Education section",
			explain: odd
				? `Your education sits under “${odd.heading}”, a heading the robot doesn't know.`
				: "There's no heading it knows, like “Education”, so your degree wasn't filed.",
			fix: odd ? "call it “Education”." : "put a plain “Education” heading on its own line above your degree.",
			lines: odd ? [odd.headingLine] : [],
			pin: odd ? pinAtEnd(c, odd.headingLine) : undefined,
		});
	}

	if (!kinds.has("skills") && !c.glued.has("skills")) {
		findings.push({
			id: "missing-skills",
			level: "small",
			title: "The robot can't find a Skills section",
			explain: "Recruiters search for skills by name, and robots look for them under a Skills heading.",
			fix: "add a short “Skills” section with the tools and skills the job asks for.",
			lines: [],
		});
	}

	const rest = unknown.filter((u) => !c.explained.has(u.headingLine));
	if (rest.length) {
		findings.push({
			id: "odd-headings",
			level: "worth",
			title: rest.length === 1 ? "A heading the robot doesn't know" : "Headings the robot doesn't know",
			explain: `The robot files your CV by its headings. It doesn't know ${rest
				.slice(0, 3)
				.map((r) => `“${r.heading}”`)
				.join(", ")}, so what's under ${rest.length === 1 ? "it" : "them"} lands in the wrong place.`,
			fix: "use plain headings like “Summary”, “Experience”, “Education” and “Skills”.",
			lines: rest.map((r) => r.headingLine),
			pin: pinAtEnd(c, rest[0].headingLine),
		});
	}

	return findings.length ? { findings } : { passed: "headings it knows", findings: [] };
};

const dates: Check = (c) => {
	if (!c.parsed.sections.some((s) => s.kind === "experience")) return null;
	if (c.parsed.experience.length) return { passed: "dates on your jobs", findings: [] };
	const section = c.parsed.sections.find((s) => s.kind === "experience");
	return {
		findings: [
			{
				id: "no-dates",
				level: "worth",
				title: "Your jobs have no dates the robot can read",
				explain: "Robots work out how long you held each job from date ranges like “Mar 2019 – Feb 2022”.",
				fix: "put the dates on the same line as the job title, like “Mar 2019 – Present”.",
				lines: section ? [section.headingLine] : [],
				pin: section ? pinAtEnd(c, section.headingLine) : undefined,
			},
		],
	};
};

const images: Check = (c) => {
	const abroad = c.target === "abroad";
	if (c.doc.docx) {
		const n = c.doc.docx.imageCount;
		if (!n) return { passed: abroad ? "no photo" : "no pictures", findings: [] };
		return {
			findings: [
				{
					id: "pictures",
					level: abroad ? "worth" : "small",
					title: n === 1 ? "There's a picture in your file" : `There are ${n} pictures in your file`,
					explain: abroad
						? "The robot can't read pictures. If one is a photo of you, recruiters in the UK, US and Canada usually leave those out."
						: "The robot can't read pictures, so anything inside them is lost.",
					fix: abroad ? "take out any photo, and write anything important as plain text." : "write anything important as plain text.",
					lines: [],
					where: "pictures",
				},
			],
		};
	}
	const pages = c.doc.pages ?? [];
	const boxes = pages.flatMap((p, i) => p.images.map((b) => ({ ...b, page: i + 1, layout: p })));
	const count = pages.reduce((n, p) => n + p.imageCount, 0);
	if (!count) return { passed: abroad ? "no photo" : "no pictures", findings: [] };
	const photo = boxes.find((b) => {
		const w = b.x1 - b.x0;
		const h = b.y1 - b.y0;
		return b.page === 1 && w >= 40 && h / w > 0.6 && h / w < 1.7 && b.y0 < b.layout.height * 0.4;
	});
	if (photo && abroad) {
		return {
			findings: [
				{
					id: "photo",
					level: "worth",
					title: "A photo, which recruiters abroad leave out",
					explain:
						"Recruiters in the UK, US and Canada usually leave photos out to avoid bias, and some stop reading. The robot can't read it either.",
					fix: "take the photo out. Rebuild it plain leaves it out for you.",
					lines: [],
					where: photo.y0 < photo.layout.height * 0.25 ? "top" : "page 1",
					pin: { page: 1, x: photo.x1 + 4, y: photo.y0 + 6 },
				},
			],
		};
	}
	const first = boxes[0];
	return {
		findings: [
			{
				id: "pictures",
				level: "small",
				title: count === 1 ? "A picture the robot can't read" : `${count} pictures the robot can't read`,
				explain: "Anything inside a picture, like the words in a logo or a skill bar, is lost.",
				fix: "write anything important as plain text.",
				lines: [],
				where: first ? `page ${first.page}` : "pictures",
				pin: first ? { page: first.page, x: first.x1 + 4, y: first.y0 + 6 } : undefined,
			},
		],
	};
};

const personal: Check = (c) => {
	if (c.target !== "abroad") return null;
	const hits: { label: string; line: number; match: string }[] = [];
	c.doc.lines.forEach((l, i) => {
		for (const [label, re] of PERSONAL) {
			const m = l.text.match(re);
			if (m) hits.push({ label, line: i + 1, match: m[0] });
		}
	});
	const section = c.parsed.sections.find((s) => s.kind === "personal");
	if (!hits.length && !section) return { passed: "no date of birth or state of origin", findings: [] };
	const labels = [...new Set(hits.map((h) => h.label))];
	const lines = [...new Set([...(section ? [section.headingLine] : []), ...hits.map((h) => h.line)])].sort((a, b) => a - b);
	const listed = labels.length
		? `Your CV gives your ${labels.slice(0, -1).join(", ")}${labels.length > 1 ? " and " : ""}${labels[labels.length - 1]}.`
		: "Your CV has a personal details section.";
	const first = hits[0];
	return {
		findings: [
			{
				id: "personal",
				level: "worth",
				title: "Personal details recruiters abroad don't expect",
				explain: `${listed} These are normal on Nigerian CVs, but recruiters in the UK, US and Canada don't expect them, and they can count against you.`,
				fix: "keep your name, town, email, phone and links, and leave the rest out.",
				lines,
				evidence: first ? { line: first.line, text: lineText(c, first.line), mark: first.match } : undefined,
				pin: first ? pinAtEnd(c, first.line) : section ? pinAtEnd(c, section.headingLine) : undefined,
			},
		],
	};
};

const length: Check = (c) => {
	if (c.target !== "abroad") return null;
	const n = c.doc.pageCount;
	if (n <= 2) return { passed: n === 1 ? "one page" : "two pages", findings: [] };
	return {
		findings: [
			{
				id: "length",
				level: "small",
				title: `${n} pages long`,
				explain: "Most recruiters abroad expect one or two pages.",
				fix: "cut older jobs down to a line each.",
				lines: [],
				where: `${n} pages`,
			},
		],
	};
};

const references: Check = (c) => {
	if (c.target !== "abroad") return null;
	const section = c.parsed.sections.find((s) => s.kind === "references");
	const onRequest = linesMatching(c, /available (?:on|upon) request/i);
	if (!section && !onRequest.length) return { passed: "no references line", findings: [] };
	const lines = [...new Set([...(section ? [section.headingLine] : []), ...onRequest])].sort((a, b) => a - b);
	return {
		findings: [
			{
				id: "references",
				level: "small",
				title: onRequest.length ? "“References available on request” uses a line" : "A references section",
				explain: "Recruiters abroad assume you'll give references when they ask.",
				fix: "take it out and use the space for your work.",
				lines,
				pin: pinAtEnd(c, lines[lines.length - 1]),
			},
		],
	};
};

const tinyText: Check = (c) => {
	if (c.doc.kind !== "pdf") return null;
	const tiny = c.doc.lines.flatMap((l, i) => (l.fontSize > 0 && l.fontSize < 7.5 && l.text.length > 3 ? [i + 1] : []));
	if (tiny.length <= 2) return { passed: "text big enough to read", findings: [] };
	return {
		findings: [
			{
				id: "tiny-text",
				level: "small",
				title: "Some text is very small",
				explain: "Text under 8 points is hard to read, and recruiters read on phones too.",
				fix: "use 10 or 11 point text for the body.",
				lines: tiny,
				pin: pinAtEnd(c, tiny[0]),
			},
		],
	};
};

/** In the order they run. The columns check goes first: it finds glued headings the others use. */
const CHECKS: Check[] = [
	columns,
	textBoxes,
	tables,
	headerFooter,
	headings,
	junk,
	contact,
	countryCode,
	links,
	dates,
	images,
	personal,
	length,
	references,
	tinyText,
];

export function check(doc: Extracted, parsed: Parsed, target: Target): Report {
	const text = doc.lines.map((l) => l.text).join("\n");
	if (text.replace(/\s/g, "").length < 60) {
		return { blocked: true, findings: [], passed: [], checks: 1 };
	}

	const rows: Placed[] = (doc.pages ?? []).flatMap((layout, i) => layout.rows.map((row) => ({ page: i + 1, row, layout })));
	const ctx: Ctx = { doc, parsed, target, text, rows, glued: new Map(), explained: new Set() };

	const findings: Finding[] = [];
	const passed: string[] = ["real text, not a picture"];
	let checks = 1;
	for (const run of CHECKS) {
		const out = run(ctx);
		if (!out) continue;
		checks++;
		if (out.passed) passed.push(out.passed);
		findings.push(...out.findings);
	}

	findings.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
	return { blocked: false, findings, passed, checks };
}
