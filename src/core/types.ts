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

export interface PageLink {
	url: string;
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

export interface PageLayout {
	width: number;
	height: number;
	rows: Row[];
	gutter: Gutter | null;
	imageCount: number;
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
	lines: string[];
}

export interface Entry {
	dates: string;
	title: string;
	detail: string;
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

export type Severity = "critical" | "high" | "medium" | "low";

export interface Issue {
	id: string;
	severity: Severity;
	title: string;
	detail: string;
	evidence?: string[];
}

export type Target = "abroad" | "nigeria";

export interface Report {
	issues: Issue[];
	passed: string[];
}
