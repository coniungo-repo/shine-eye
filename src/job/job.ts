import { extractTerms, type Term, termOf } from "./terms";

/** A job posting the person pasted, with their own changes to the terms we picked out. */
export interface Job {
	posting: string;
	/** Labels of terms the person took out. */
	removed: string[];
	/** Terms the person typed in. */
	added: string[];
}

const KEY = "shine-eye:job:v1";

/** The postings we can read: long enough to hold some requirements. */
export const MIN_POSTING = 40;

export function newJob(posting: string): Job {
	return { posting: posting.trim(), removed: [], added: [] };
}

/** The terms to compare: the ones we found, minus the ones taken out, plus the ones typed in. */
export function termsOf(job: Job): Term[] {
	const out: Term[] = [];
	const seen = new Set<string>();
	const removed = new Set(job.removed.map((r) => r.toLowerCase()));
	for (const t of [...extractTerms(job.posting), ...job.added.map(termOf)]) {
		const key = t.label.toLowerCase();
		if (removed.has(key) || seen.has(key)) continue;
		seen.add(key);
		out.push(t);
	}
	return out;
}

export function removeTerm(job: Job, label: string): Job {
	return { ...job, removed: [...job.removed, label], added: job.added.filter((a) => a.toLowerCase() !== label.toLowerCase()) };
}

export function addTerm(job: Job, label: string): Job {
	const clean = label.trim().replace(/\s+/g, " ");
	if (!clean) return job;
	return { ...job, added: [...job.added, clean], removed: job.removed.filter((r) => r.toLowerCase() !== clean.toLowerCase()) };
}

export function loadJob(): Job | null {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return null;
		const j = JSON.parse(raw) as Partial<Job>;
		if (typeof j.posting !== "string") return null;
		return { posting: j.posting, removed: Array.isArray(j.removed) ? j.removed : [], added: Array.isArray(j.added) ? j.added : [] };
	} catch {
		return null;
	}
}

export function saveJob(job: Job | null): void {
	try {
		if (job) localStorage.setItem(KEY, JSON.stringify(job));
		else localStorage.removeItem(KEY);
	} catch {
		// Private browsing can refuse storage. The comparison still works for this visit.
	}
}
