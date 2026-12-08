/** A piece of text as it sits on a PDF page. Coordinates are in PDF points, origin top-left. */
export interface Run {
	text: string;
	x: number;
	/** Baseline, measured from the top of the page. */
	y: number;
	width: number;
	fontSize: number;
	bold: boolean;
}

export interface Gutter {
	x0: number;
	x1: number;
}

export interface Segment {
	x0: number;
	x1: number;
	text: string;
	/** 0 = left column, 1 = right column, -1 = spans the gutter (or no columns). */
	col: number;
}

/** One visual row of text across the whole page. */
export interface Row {
	top: number;
	bottom: number;
	baseline: number;
	fontSize: number;
	bold: boolean;
	segments: Segment[];
}

/** A rectangle on a page, in points, origin top-left. */
export interface Box {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

export interface PageLink extends Box {
	url: string;
}

export interface PageLayout {
	width: number;
	height: number;
	rows: Row[];
	gutter: Gutter | null;
	imageCount: number;
	/** Where each picture sits, leaving out tiny ones like icons. */
	images: Box[];
	links: PageLink[];
}

/** A line of text in the order a parser reads it. */
export interface Line {
	text: string;
	page: number;
	fontSize: number;
	bold: boolean;
	/** Set for DOCX headings (h1–h6). */
	headingStyle?: boolean;
	/** The robot's line number this came from (1-based). Set when lines are re-ordered. */
	source?: number;
}

export interface DocxSignals {
	headerText: string[];
	footerText: string[];
	tableCount: number;
	textBoxCount: number;
	columnCount: number;
	imageCount: number;
	/** Hyperlink targets in the document body. */
	hyperlinks: string[];
}

export interface Extracted {
	kind: "pdf" | "docx";
	fileName: string;
	pageCount: number;
	/** Lines in the order a simple parser reads them. */
	lines: Line[];
	/** PDF only. */
	pages?: PageLayout[];
	/** DOCX only. */
	docx?: DocxSignals;
}

export type SectionKind =
	| "summary"
	| "experience"
	| "education"
	| "skills"
	| "projects"
	| "certifications"
	| "awards"
	| "volunteering"
	| "languages"
	| "interests"
	| "references"
	| "publications"
	| "personal"
	| "unknown";

export interface Section {
	kind: SectionKind;
	heading: string;
	/** Line number of the heading (1-based, in the robot's numbering). */
	headingLine: number;
	lines: string[];
	/** The robot's line number for each entry in `lines`. */
	lineNumbers: number[];
}

export interface Entry {
	dates: string;
	title: string;
	detail: string;
	/** Index of the date line within the lines that were parsed. */
	index: number;
}

export interface Parsed {
	name: string | null;
	emails: string[];
	phones: string[];
	links: string[];
	sections: Section[];
	experience: Entry[];
	education: string[];
	skills: string[];
	bodySize: number;
}

export type Target = "abroad" | "nigeria";

/** Serious, Worth fixing, Small. */
export type Level = "serious" | "worth" | "small";

/** Where a finding's pin goes: a point on a page, in points. */
export interface Pin {
	page: number;
	x: number;
	y: number;
}

export interface Evidence {
	line: number;
	text: string;
	/** The part that went wrong, underlined. */
	mark?: string;
}

export interface Finding {
	id: string;
	level: Level;
	title: string;
	/** What happened, in plain words. */
	explain: string;
	/** What to do. */
	fix: string;
	/** The robot's line numbers this is about. */
	lines: number[];
	/** Used instead of line numbers when the problem isn't a line, like a photo. */
	where?: string;
	evidence?: Evidence;
	/** Extra examples, such as the details it found. */
	examples?: string[];
	pin?: Pin;
	/** Set when the two columns explain this finding. */
	cause?: "columns";
	/** The section the robot lost, such as "Education". */
	lost?: string;
}

export interface Report {
	/** True when there was no text to read at all. */
	blocked: boolean;
	findings: Finding[];
	/** Short labels for checks that passed, such as "one column". */
	passed: string[];
	/** How many checks ran for this file and target. */
	checks: number;
}
