import { findEmails, findLinks, findPhones } from "./parse";
import type { Extracted, Issue, Parsed, Report, Target } from "./types";

export const JUNK = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uE000-\uF8FF\uFFFD]/;
const LIGATURE = /[\uFB00-\uFB06]/;

const PERSONAL: [string, RegExp][] = [
	["Date of birth or age", /\b(?:date of birth|d\.?o\.?b\.?|born on|age\s*[:\-]?\s*\d{2})\b/i],
	["Marital status", /\bmarital status\b|\bstatus\s*[:\-]\s*(?:single|married)\b/i],
	["State of origin / LGA", /\b(?:state of origin|l\.g\.a|lga|local government area)\b/i],
	["Religion", /\breligion\s*[:\-]/i],
	["Gender / sex", /\b(?:gender|sex)\s*[:\-]/i],
	["Next of kin", /\bnext of kin\b/i],
	["National ID / NIN / BVN", /\b(?:nin|bvn|national identification)\b/i],
];

function wordsWith(text: string, re: RegExp, max = 6): string[] {
	const words = text.split(/\s+/).filter((w) => re.test(w));
	return [...new Set(words)].slice(0, max);
}

export function check(doc: Extracted, parsed: Parsed, target: Target): Report {
	const issues: Issue[] = [];
	const passed: string[] = [];
	const text = doc.lines.map((l) => l.text).join("\n");

	if (text.replace(/\s/g, "").length < 60) {
		issues.push({
			id: "no-text",
			severity: "critical",
			title: "There's no readable text in this file",
			detail:
				"It was probably scanned, or exported as an image. A parser sees a blank page. Export it again from Word, Google Docs or your design tool as a text PDF.",
		});
		return { issues, passed };
	}
	passed.push("Text can be selected and read");

	// Layout
	const columnPages = (doc.pages ?? []).map((p, i) => (p.gutter ? i + 1 : 0)).filter(Boolean);
	const columnNote = columnPages.length ? " Your two-column layout may also be hiding it: see above." : "";
	if (columnPages.length) {
		const sample = (doc.pages ?? [])
			.flatMap((p) => p.rows)
			.filter((r) => r.segments.some((s) => s.col === 0) && r.segments.some((s) => s.col === 1))
			.slice(0, 3)
			.map((r) => r.segments.map((s) => s.text).join("  ⟶  "));
		issues.push({
			id: "columns",
			severity: "high",
			title: `Two-column layout on page ${columnPages.join(", ")}`,
			detail:
				"Many parsers read straight across the page, so lines from your two columns get stitched together. Section headings get buried and dates land next to the wrong job. Use a single column.",
			evidence: sample,
		});
	} else if (doc.kind === "pdf") {
		passed.push("Single-column layout");
	}

	if (doc.docx) {
		const d = doc.docx;
		if (d.columnCount > 1) {
			issues.push({
				id: "docx-columns",
				severity: "high",
				title: `The document is set to ${d.columnCount} columns`,
				detail: "Parsers often read columns out of order. Switch the layout back to one column.",
			});
		}
		if (d.textBoxCount) {
			issues.push({
				id: "textboxes",
				severity: "high",
				title: `${d.textBoxCount} text box${d.textBoxCount > 1 ? "es" : ""}`,
				detail: "Text inside text boxes is often skipped entirely. Move that text into normal paragraphs.",
			});
		}
		if (d.tableCount) {
			issues.push({
				id: "tables",
				severity: "medium",
				title: `${d.tableCount} table${d.tableCount > 1 ? "s" : ""}`,
				detail:
					"Some parsers read table cells out of order or skip them. If you used a table for layout, replace it with plain paragraphs.",
			});
		}
		const headerText = [...d.headerText, ...d.footerText].join(" ");
		if (headerText.trim()) {
			const hasContact = findEmails(headerText).length || findPhones(headerText).length;
			issues.push({
				id: "header-footer",
				severity: hasContact ? "high" : "low",
				title: hasContact ? "Your contact details are in the page header or footer" : "Text in the page header or footer",
				detail:
					"Many parsers ignore Word headers and footers. Anything in them is invisible. Move it into the body of the document.",
				evidence: [headerText.slice(0, 160)],
			});
		}
	}

	// Characters
	if (JUNK.test(text)) {
		issues.push({
			id: "junk-chars",
			severity: "medium",
			title: "Icons or symbols came through as junk characters",
			detail:
				"Icons from icon fonts and special bullets (often Wingdings or Symbol) turn into unreadable characters. Use plain text labels like “Email:” and simple bullets like • or -.",
			evidence: wordsWith(text, JUNK).map((w) => w.replace(new RegExp(JUNK.source, "g"), "�")),
		});
	} else {
		passed.push("No junk characters from icons or symbol fonts");
	}
	if (LIGATURE.test(text)) {
		issues.push({
			id: "ligatures",
			severity: "low",
			title: "Some letters are joined into a single character",
			detail:
				"Letter pairs like “fi” and “fl” were stored as single ligature characters, so a keyword search for “finance” may not match “ﬁnance”. Turn off ligatures in your design tool, or export from a different app.",
			evidence: wordsWith(text, LIGATURE),
		});
	}

	// Contact details
	if (parsed.emails.length) passed.push(`Email found: ${parsed.emails[0]}`);
	else
		issues.push({
			id: "no-email",
			severity: "high",
			title: "No email address found",
			detail: "Recruiters can't contact you. Put your email in plain text near the top, not in an icon, image or header.",
		});
	if (parsed.phones.length) passed.push(`Phone found: ${parsed.phones[0]}`);
	else
		issues.push({
			id: "no-phone",
			severity: "medium",
			title: "No phone number found",
			detail:
				target === "abroad"
					? "Add a number with your country code, for example +234 803 000 0000."
					: "Add a phone number near the top in plain text.",
		});

	// Links that only exist as clickable words
	const hidden = [...(doc.pages ?? []).flatMap((p) => p.links), ...(doc.docx?.hyperlinks ?? []).map((url) => ({ url }))]
		.filter((l) => /^https?:/i.test(l.url))
		.filter((l) => {
			const bare = l.url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "").toLowerCase();
			return !text.toLowerCase().includes(bare.split("?")[0]);
		});
	if (hidden.length) {
		issues.push({
			id: "hidden-links",
			severity: "medium",
			title: `${hidden.length} link${hidden.length > 1 ? "s are" : " is"} hidden behind a word`,
			detail:
				"Parsers read the visible text, not the link behind it. If it says “LinkedIn” but the address isn't written out, the address is lost. Write the URL itself, like linkedin.com/in/yourname.",
			evidence: [...new Set(hidden.map((l) => l.url))].slice(0, 4),
		});
	} else if (findLinks(text).length) {
		passed.push("Links are written out as text");
	}

	// Sections
	const kinds = new Set(parsed.sections.map((s) => s.kind));
	const missing = (["experience", "education", "skills"] as const).filter((k) => !kinds.has(k));
	if (missing.length === 3) {
		issues.push({
			id: "no-sections",
			severity: "high",
			title: "No standard section headings found",
			detail:
				"Parsers file your content by looking for headings like Experience, Education and Skills. Without them, everything lands in one pile.",
		});
	} else {
		for (const k of missing) {
			issues.push({
				id: `missing-${k}`,
				severity: k === "experience" ? "high" : k === "education" ? "medium" : "low",
				title: `No “${k[0].toUpperCase()}${k.slice(1)}” section found`,
				detail:
					k === "experience"
						? `If you have one, give it a standard heading like “Experience” or “Work Experience” on its own line.${columnNote}`
						: `If you have one, give it a plain heading like “${k[0].toUpperCase()}${k.slice(1)}” on its own line.${columnNote}`,
			});
		}
		const found = (["experience", "education", "skills"] as const).filter((k) => kinds.has(k));
		if (found.length) passed.push(`Standard headings found: ${found.join(", ")}`);
	}
	const odd = parsed.sections.filter((s) => s.kind === "unknown").map((s) => s.heading);
	if (odd.length) {
		issues.push({
			id: "odd-headings",
			severity: "medium",
			title: "Headings a parser won't recognise",
			detail:
				"These look like section headings but don't use standard names, so a parser may not know what's under them. Rename them, for example “Where I've worked” → “Experience”.",
			evidence: odd.slice(0, 6),
		});
	}
	if (kinds.has("experience")) {
		if (parsed.experience.length) passed.push(`${parsed.experience.length} job date range(s) read`);
		else
			issues.push({
				id: "no-dates",
				severity: "medium",
				title: "No dates found in your experience",
				detail:
					"Parsers work out how long you've held each role from date ranges. Use a format like “Jan 2021 – Present” or “03/2019 – 06/2021” on the same line as the job title.",
			});
	}

	// Images
	const images = doc.kind === "pdf" ? (doc.pages ?? []).reduce((n, p) => n + p.imageCount, 0) : (doc.docx?.imageCount ?? 0);
	if (images) {
		const photoLikely = target === "abroad" && ((doc.pages?.[0]?.imageCount ?? 0) > 0 || doc.kind === "docx");
		issues.push({
			id: "images",
			severity: photoLikely ? "medium" : "low",
			title: `${images} image${images > 1 ? "s" : ""} in the file`,
			detail: photoLikely
				? "Parsers can't read images, so text inside logos, icons or skill charts is lost. If one of these is a photo of you, remove it: in the UK, US and Canada, recruiters often discard CVs with photos to avoid bias claims."
				: "Parsers can't read images. Anything inside them, like text in a logo, icon or skill bar, is lost.",
		});
	}

	// Personal details (international norms)
	if (target === "abroad") {
		const found = PERSONAL.filter(([, re]) => re.test(text)).map(([label]) => label);
		if (kinds.has("personal")) found.unshift("A personal details section");
		if (found.length) {
			issues.push({
				id: "personal",
				severity: "medium",
				title: "Personal details international recruiters don't expect",
				detail:
					"These are common on Nigerian CVs, but in the UK, US, Canada and most remote roles they're left out, and some recruiters reject CVs that include them. Keep your name, location (city, country), email, phone and links.",
				evidence: [...new Set(found)],
			});
		} else {
			passed.push("No personal details that international recruiters avoid");
		}
		if (doc.pageCount > 2) {
			issues.push({
				id: "length",
				severity: "low",
				title: `${doc.pageCount} pages long`,
				detail: "Most international recruiters expect 1–2 pages. Cut older roles down to a line each.",
			});
		}
		if (kinds.has("references")) {
			issues.push({
				id: "references",
				severity: "low",
				title: "References section",
				detail: "“References available on request” is assumed abroad. You can use the space for something else.",
			});
		}
	}

	// Tiny text
	if (doc.kind === "pdf") {
		const tiny = doc.lines.filter((l) => l.fontSize > 0 && l.fontSize < 7.5 && l.text.length > 3);
		if (tiny.length > 2) {
			issues.push({
				id: "tiny-text",
				severity: "low",
				title: "Some text is very small",
				detail: "Text under 8pt is hard for people to read, and recruiters read on phones too. Aim for 10–11pt body text.",
				evidence: tiny.slice(0, 3).map((l) => l.text.slice(0, 60)),
			});
		}
	}

	const order = { critical: 0, high: 1, medium: 2, low: 3 };
	issues.sort((a, b) => order[a.severity] - order[b.severity]);
	return { issues, passed };
}
