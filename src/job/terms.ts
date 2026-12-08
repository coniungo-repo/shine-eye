import type { Line } from "../core/types";

/** A skill, tool or qualification a job posting asks for. */
export interface Term {
	/** How we show it, in the posting's own spelling where we can. */
	label: string;
	/** Lowercase spellings that count as the same thing. */
	aliases: string[];
}

/**
 * Common skills, tools and qualifications, with the other names they go by.
 * The first spelling is the label. Kept to things recruiters search for by name.
 */
const KNOWN: string[][] = [
	// Software
	["JavaScript", "js", "ecmascript"],
	["TypeScript", "ts"],
	["Python"],
	["Java"],
	["Go", "golang"],
	["Kotlin"],
	["Swift"],
	["PHP"],
	["Ruby", "ruby on rails", "rails"],
	["C#", "c sharp", ".net", "dotnet"],
	["C++", "cpp"],
	["Rust"],
	["Elixir"],
	["Scala"],
	["Dart"],
	["Flutter"],
	["React", "react.js", "reactjs"],
	["React Native"],
	["Next.js", "nextjs"],
	["Vue", "vue.js", "vuejs"],
	["Angular"],
	["Node.js", "node", "nodejs"],
	["Express", "express.js"],
	["Django"],
	["Flask"],
	["FastAPI"],
	["Laravel"],
	["Spring", "spring boot"],
	["HTML", "html5"],
	["CSS", "css3"],
	["Tailwind", "tailwind css", "tailwindcss"],
	["GraphQL"],
	["REST", "rest api", "rest apis", "restful"],
	["SQL"],
	["PostgreSQL", "postgres"],
	["MySQL"],
	["MongoDB", "mongo"],
	["Redis"],
	["Kafka", "apache kafka"],
	["Docker"],
	["Kubernetes", "k8s"],
	["Terraform"],
	["AWS", "amazon web services"],
	["Azure", "microsoft azure"],
	["Google Cloud", "gcp", "google cloud platform"],
	["Firebase"],
	["Linux"],
	["GitHub Actions"],
	["Git", "github", "gitlab"],
	["Code review", "code reviews"],
	["System design"],
	["Event-driven architecture", "event-driven", "event driven"],
	["gRPC"],
	["OAuth", "oauth 2.0", "oauth2"],
	["PCI DSS", "pci-dss"],
	["Open banking"],
	["API integration", "api integrations", "api-based integrations"],
	["Payment gateways", "payment gateway"],
	["Observability"],
	["Datadog"],
	["Grafana"],
	["Prometheus"],
	["OpenTelemetry"],
	["Redux"],
	["React Query", "tanstack query"],
	["Zustand"],
	["Storybook"],
	["Playwright"],
	["Vercel"],
	["Webpack"],
	["Vite"],
	["Web performance", "core web vitals"],
	["Accessibility", "wcag", "a11y"],
	["CI/CD", "ci cd", "continuous integration"],
	["Microservices"],
	["Unit testing", "unit tests"],
	["Jest"],
	["Cypress"],
	["Selenium"],
	["Android"],
	["iOS"],
	["Machine learning", "ml"],
	["Deep learning"],
	["TensorFlow"],
	["PyTorch"],
	["NLP", "natural language processing"],
	["Cybersecurity", "cyber security", "information security"],
	["Penetration testing", "pen testing"],
	["Networking", "network administration"],
	["Agile"],
	["Scrum"],
	["Kanban"],
	["Jira"],
	["Confluence"],
	// Data
	["Excel", "microsoft excel", "ms excel"],
	["Power BI", "powerbi"],
	["Tableau"],
	["Looker"],
	["Google Analytics", "ga4"],
	["Data analysis", "data analytics"],
	["Data visualisation", "data visualization"],
	["Statistics"],
	["R"],
	["SPSS"],
	["pandas"],
	["NumPy"],
	["Power Query"],
	["VLOOKUP"],
	["Pivot tables", "pivot table"],
	["Metabase"],
	["Cohort analysis", "cohort analyses"],
	["Credit scoring"],
	["Data modelling", "data modeling"],
	["Stata"],
	["ETL"],
	["dbt"],
	["Snowflake"],
	["BigQuery"],
	["Airflow", "apache airflow"],
	["Spark", "apache spark", "pyspark"],
	// Design and product
	["Figma"],
	["Sketch"],
	["Adobe XD"],
	["Photoshop", "adobe photoshop"],
	["Illustrator", "adobe illustrator"],
	["InDesign", "adobe indesign"],
	["Canva"],
	["UX research", "user research"],
	["Usability testing"],
	["Wireframing", "wireframes"],
	["Prototyping", "prototypes"],
	["Design systems", "design system"],
	["UX design", "ux", "user experience"],
	["UI design", "ui", "user interface design"],
	["Interaction design"],
	["Information architecture"],
	["Visual design"],
	["Motion design"],
	["Lottie"],
	["Product management"],
	["Roadmapping", "product roadmap", "roadmaps"],
	["A/B testing", "ab testing", "a b testing"],
	// Business, finance and operations
	["Project management"],
	["Stakeholder management"],
	["Financial modelling", "financial modeling"],
	["Financial reporting"],
	["Budgeting"],
	["Forecasting"],
	["Accounting"],
	["Bookkeeping"],
	["Reconciliation", "reconciliations", "bank reconciliation", "bank reconciliations"],
	["Settlement"],
	["Cash flow management", "cash flow"],
	["Management accounts"],
	["Financial analysis"],
	["VAT"],
	["WHT", "withholding tax"],
	["PAYE"],
	["Zoho Books"],
	["Auditing", "audit"],
	["Taxation", "tax"],
	["IFRS"],
	["GAAP"],
	["QuickBooks"],
	["Sage"],
	["SAP"],
	["Oracle"],
	["Xero"],
	["Payroll"],
	["Risk management"],
	["Compliance"],
	["KYC"],
	["AML", "anti money laundering", "anti-money laundering"],
	["Credit analysis", "credit risk"],
	["Procurement"],
	["Supply chain", "supply chain management"],
	["Logistics"],
	["Inventory management", "inventory"],
	["Warehouse management", "wms"],
	["ERP"],
	["Fleet management", "fleet"],
	["Last-mile delivery", "last mile"],
	["HSE", "health and safety"],
	["Operations management"],
	["Customer service", "customer support"],
	["Customer success"],
	["CRM"],
	["Salesforce"],
	["HubSpot"],
	["Zendesk"],
	["Freshdesk"],
	["Live chat"],
	["Call centre", "call center"],
	["Sales"],
	["Business development"],
	["Account management"],
	["Negotiation"],
	["Recruitment", "recruiting", "talent acquisition"],
	["Onboarding"],
	["HR", "human resources"],
	["HRIS"],
	["Employee relations"],
	["Performance management"],
	["Labour law", "labour act", "labor law"],
	// Marketing and content
	["Digital marketing"],
	["Social media", "social media management", "social media marketing"],
	["SEO", "search engine optimisation", "search engine optimization"],
	["SEM"],
	["Google Ads", "adwords"],
	["Meta Ads", "facebook ads"],
	["Email marketing"],
	["Content marketing"],
	["Copywriting"],
	["Content writing"],
	["Brand strategy", "branding"],
	["Market research"],
	["Competitor analysis", "competitive analysis"],
	["Lead generation"],
	["Campaign management", "marketing campaigns"],
	["Go-to-market", "go to market", "gtm"],
	["Instagram"],
	["TikTok"],
	["LinkedIn"],
	["Public relations", "pr"],
	["WordPress"],
	["Shopify"],
	["Mailchimp"],
	// Office and general
	["Microsoft Office", "ms office", "microsoft 365", "office 365"],
	["Word", "microsoft word", "ms word"],
	["PowerPoint", "microsoft powerpoint"],
	["Google Workspace", "g suite", "gsuite"],
	["Google Sheets"],
	["Attention to detail"],
	["Communication", "communication skills"],
	["Leadership"],
	["Problem solving", "problem-solving"],
	["Presentation", "presentations", "presentation skills"],
	["Research"],
	["Mentoring", "mentor", "mentorship"],
	// Qualifications
	["ACCA"],
	["ICAN"],
	["CFA"],
	["CIMA"],
	["CIPD"],
	["CIPM"],
	["PMP"],
	["PRINCE2"],
	["CPA"],
	["CISSP"],
	["CCNA"],
	["CompTIA"],
	["Bachelor's degree", "bachelors degree", "bachelor degree", "bsc", "b.sc", "ba", "beng", "b.eng"],
	["Master's degree", "masters degree", "master degree", "msc", "m.sc", "mba"],
	["HND"],
	["NYSC"],
];

/** Capitalised words that aren't skills: places, time zones, everyday words in a posting. */
const NOT_TERMS = new Set(
	[
		"a", "an", "and", "the", "or", "to", "in", "on", "at", "of", "for", "with", "by", "from", "as", "is", "are", "be", "we", "you", "our", "your",
		"us", "uk", "eu", "usa", "uae", "it", "i", "cv", "ok", "am", "pm", "gmt", "wat", "est", "pst", "utc", "ngn", "usd", "gbp", "eur", "ceo", "cto",
		"cfo", "coo", "vp", "faq", "q1", "q2", "q3", "q4", "kpi", "kpis", "okr", "okrs", "etc", "eg", "ie", "nb", "asap", "tbd", "n/a", "llc", "ltd", "plc",
		"inc", "remote", "hybrid", "onsite", "hmo", "pfa", "nhf", "wpm", "eeo", "pto", "ote", "esop", "rsu", "faqs", "cet", "wfh", "firs", "cac", "lasg", "lagos", "abuja", "nigeria", "london", "apply", "about", "role", "job", "team", "we're", "you'll",
	].map((w) => w.toLowerCase()),
);

/** Lowercase, with dashes and runs of spaces made into single spaces. */
export function normalise(text: string): string {
	return text
		.toLowerCase()
		.replace(/[‐-―]/g, "-")
		.replace(/[’']/g, "'")
		.replace(/\s+/g, " ");
}

function escape(s: string): string {
	return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** A pattern that finds a spelling as a whole word or phrase, letting spaces and hyphens stand in for each other. */
function patternOf(alias: string): RegExp {
	const body = escape(normalise(alias)).replace(/(?:\\-| )/g, "[\\s-]+");
	return new RegExp(`(?<![a-z0-9+#])${body}(?![a-z0-9+#]|\\.[a-z0-9])`, "i");
}

const cache = new Map<string, RegExp>();
function pattern(alias: string): RegExp {
	let p = cache.get(alias);
	if (!p) {
		p = patternOf(alias);
		cache.set(alias, p);
	}
	return p;
}

/** True when the text mentions the term by any of its names. Names of one or two letters (Go, R, UX) must be written like a name. */
export function mentions(text: string, term: Term): boolean {
	const t = normalise(text);
	return term.aliases.some((a) => (a.length > 2 ? pattern(a).test(t) : shortNameFits(text, a, term.label)));
}

/** One-letter and two-letter names (R, Go, ML) only count when the posting writes them like a name: "Go" or "GO", not "go". */
function shortNameFits(posting: string, alias: string, label: string): boolean {
	if (alias.length > 2) return true;
	const spellings = [alias.toUpperCase(), ...(label.toLowerCase() === alias ? [label] : [])];
	return spellings.some((s) => new RegExp(`(?<![A-Za-z0-9])${escape(s)}(?![A-Za-z0-9])`).test(posting));
}

const KNOWN_TERMS: Term[] = KNOWN.map(([label, ...rest]) => ({
	label: label ?? "",
	aliases: [label ?? "", ...rest].map((a) => a.toLowerCase()),
}));

/** Make a term from a word the person typed in. */
export function termOf(label: string): Term {
	const clean = label.trim().replace(/\s+/g, " ");
	const known = KNOWN_TERMS.find((t) => t.aliases.includes(clean.toLowerCase()));
	return known ?? { label: clean, aliases: [clean.toLowerCase()] };
}

/** Words that look like the name of a tool or a qualification: acronyms, CamelCase (HubSpot, gRPC), and names like Node.js, C++ or C#. */
const NAME_LIKE = /(?<![A-Za-z0-9])(?:[A-Z]{2,6}s?|[A-Z][a-z]+[A-Z][A-Za-z]+|[a-z]{1,3}[A-Z][A-Za-z]+|[A-Za-z][A-Za-z0-9]*(?:\.js|\+\+|#))(?![A-Za-z0-9+#])/g;

/** The skills, tools and qualifications a job posting asks for, most mentioned first. */
export function extractTerms(posting: string, limit = 30): Term[] {
	const text = normalise(posting);
	type Hit = { term: Term; spans: [number, number][]; at: number };
	const known: Hit[] = [];

	for (const term of KNOWN_TERMS) {
		const spans: [number, number][] = [];
		for (const alias of term.aliases) {
			if (!shortNameFits(posting, alias, term.label)) continue;
			for (const m of text.matchAll(new RegExp(pattern(alias).source, "gi"))) {
				const start = m.index ?? 0;
				spans.push([start, start + m[0].length]);
			}
		}
		if (spans.length) known.push({ term, spans, at: Math.min(...spans.map((sp) => sp[0])) });
	}

	// A term only ever seen inside a longer one ("research" in "UX research", "BI" in "Power BI") is part of that one.
	const inside = (sp: [number, number], self: Hit) =>
		known.some((o) => o !== self && o.spans.some(([a, b]) => a <= sp[0] && sp[1] <= b && b - a > sp[1] - sp[0]));
	const kept = known.filter((h) => !h.spans.every((sp) => inside(sp, h)));
	const found = kept.map((h) => ({ term: h.term, count: h.spans.length, at: h.at }));

	// Names we don't know yet, like a company's own tools. Pieces of names we already have ("CI" in "CI/CD",
	// "MS" in "MS Office") and plurals ("APIs", "SLAs") don't count separately.
	const words = new Set(kept.flatMap((h) => h.term.aliases.flatMap((a) => a.split(/[\s/.-]+/))));
	const singular = (key: string) => (key.length > 3 && key.endsWith("s") ? key.slice(0, -1) : key);
	const extra = new Map<string, { term: Term; count: number; at: number }>();
	for (const m of posting.matchAll(NAME_LIKE)) {
		const word = m[0];
		const key = singular(word.toLowerCase());
		if (NOT_TERMS.has(key) || NOT_TERMS.has(word.toLowerCase()) || words.has(key) || kept.some((h) => mentions(word, h.term))) continue;
		const seen = extra.get(key);
		if (seen) seen.count++;
		else extra.set(key, { term: { label: word.length > 3 && /[A-Z]s$/.test(word) ? word.slice(0, -1) : word, aliases: [key, `${key}s`] }, count: 1, at: m.index ?? 0 });
	}
	found.push(...extra.values());

	return found
		.sort((a, b) => b.count - a.count || a.at - b.at)
		.slice(0, limit)
		.map((f) => f.term);
}

export type TermStatus = "found" | "tangled" | "split" | "missing";

export interface TermResult {
	term: Term;
	status: TermStatus;
	/** The robot's line numbers where it is, or where the broken pieces are. */
	lines: number[];
}

/**
 * Where each term is in what the robot read.
 * - found: on a line the robot read cleanly (a term wrapped onto the next line counts).
 * - tangled: only on lines where the two columns ran together.
 * - split: a person reading the columns can see it, but the robot reads it broken apart.
 * - missing: not in the CV at all.
 */
export function compareTerms(terms: Term[], robot: Line[], human: Line[], tangled: ReadonlySet<number>): TermResult[] {
	return terms.map((term) => {
		const on: number[] = [];
		robot.forEach((l, i) => {
			if (mentions(l.text, term)) on.push(i + 1);
		});
		if (!on.length) {
			for (let i = 0; i + 1 < robot.length; i++) {
				const a = robot[i];
				const b = robot[i + 1];
				if (a && b && mentions(`${a.text} ${b.text}`, term)) on.push(i + 1, i + 2);
				if (on.length) break;
			}
		}
		if (on.length) {
			const clean = on.filter((n) => !tangled.has(n));
			return clean.length ? { term, status: "found", lines: clean } : { term, status: "tangled", lines: on };
		}
		for (let i = 0; i < human.length; i++) {
			const a = human[i];
			const b = human[i + 1];
			if (a && mentions(a.text, term)) return { term, status: "split", lines: [a.source ?? i + 1] };
			if (a && b && mentions(`${a.text} ${b.text}`, term)) {
				return { term, status: "split", lines: [a.source ?? i + 1, b.source ?? i + 2].sort((x, y) => x - y) };
			}
		}
		return { term, status: "missing", lines: [] };
	});
}

/** The terms a piece of text doesn't mention yet. */
export function missingFrom(terms: Term[], text: string): Term[] {
	return terms.filter((t) => !mentions(text, t));
}
