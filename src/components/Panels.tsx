import { useState } from "react";
import type { Extracted, Issue, Parsed, Report, Severity } from "../core/types";

const SEV: Record<Severity, { label: string; dot: string; text: string }> = {
	critical: { label: "Blocker", dot: "bg-critical", text: "text-critical" },
	high: { label: "Serious", dot: "bg-high", text: "text-high" },
	medium: { label: "Fix this", dot: "bg-medium", text: "text-medium" },
	low: { label: "Minor", dot: "bg-low", text: "text-low" },
};

export function Verdict({ report }: { report: Report }) {
	const worst = report.issues[0]?.severity;
	const headline =
		worst === "critical"
			? "A parser can't read this."
			: worst === "high"
				? "Parsers will struggle with this."
				: worst === "medium"
					? "Mostly readable, with a few things to fix."
					: "Parsers can read this cleanly.";
	const counts = (["critical", "high", "medium", "low"] as const)
		.map((s) => [s, report.issues.filter((i) => i.severity === s).length] as const)
		.filter(([, n]) => n);
	return (
		<div className="flex flex-col gap-2">
			<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{headline}</h2>
			<p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
				{counts.map(([s, n]) => (
					<span key={s} className="flex items-center gap-1.5">
						<span className={`size-2 rounded-full ${SEV[s].dot}`} />
						{n} {SEV[s].label.toLowerCase()}
					</span>
				))}
				<span className="flex items-center gap-1.5">
					<span className="size-2 rounded-full bg-pass" />
					{report.passed.length} passed
				</span>
			</p>
		</div>
	);
}

function IssueCard({ issue }: { issue: Issue }) {
	const s = SEV[issue.severity];
	return (
		<li className="rounded-lg border border-line bg-film-2 p-4">
			<div className="flex items-start gap-3">
				<span className={`mt-1.5 size-2 shrink-0 rounded-full ${s.dot}`} />
				<div className="flex min-w-0 flex-col gap-1.5">
					<p className="font-medium">
						{issue.title} <span className={`ml-1 text-xs font-normal ${s.text}`}>{s.label}</span>
					</p>
					<p className="text-sm leading-relaxed text-ink-2">{issue.detail}</p>
					{issue.evidence?.length ? (
						<ul className="mt-1 flex flex-col gap-1">
							{issue.evidence.map((e) => (
								<li key={e} className="truncate rounded bg-film px-2 py-1 font-mono text-xs text-ink-2" title={e}>
									{e}
								</li>
							))}
						</ul>
					) : null}
				</div>
			</div>
		</li>
	);
}

export function Issues({ report }: { report: Report }) {
	return (
		<section className="flex flex-col gap-4">
			{report.issues.length > 0 && (
				<ul className="flex flex-col gap-3">
					{report.issues.map((i) => (
						<IssueCard key={i.id} issue={i} />
					))}
				</ul>
			)}
			{report.passed.length > 0 && (
				<ul className="flex flex-col gap-1.5 rounded-lg border border-line/60 p-4 text-sm text-ink-2">
					{report.passed.map((p) => (
						<li key={p} className="flex items-start gap-2">
							<span className="text-pass" aria-hidden>
								✓
							</span>
							<span className="min-w-0 break-words">{p}</span>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}

/** Make invisible junk characters visible. */
function showJunk(text: string) {
	const parts = text.split(/([\u0000-\u0008\u000B\u000C\u000E-\u001F\uE000-\uF8FF\uFFFD])/);
	return parts.map((p, i) =>
		i % 2 ? (
			// biome-ignore lint/suspicious/noArrayIndexKey: static split
			<span key={i} className="rounded bg-critical/20 px-0.5 text-critical" title="Unreadable character">
				�
			</span>
		) : (
			p
		),
	);
}

export function RobotText({ doc }: { doc: Extracted }) {
	const [copied, setCopied] = useState(false);
	const text = doc.lines.map((l) => l.text).join("\n");
	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-center justify-between text-xs text-ink-3">
				<span>{doc.lines.length} lines, in the order a simple parser reads them</span>
				<button
					type="button"
					className="hover:text-ink"
					onClick={() => {
						navigator.clipboard.writeText(text);
						setCopied(true);
						setTimeout(() => setCopied(false), 1500);
					}}
				>
					{copied ? "Copied" : "Copy text"}
				</button>
			</div>
			<ol className="max-h-[70vh] overflow-auto rounded-lg border border-line bg-film py-2 font-mono text-[12.5px] leading-relaxed">
				{doc.lines.map((l, i) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: lines are static per document
					<li key={i} className="flex gap-3 px-3 hover:bg-film-2">
						<span className="w-7 shrink-0 text-right text-ink-3 select-none">{i + 1}</span>
						<span className="min-w-0 break-words whitespace-pre-wrap text-ink-2">{showJunk(l.text)}</span>
					</li>
				))}
			</ol>
			{doc.docx && (doc.docx.headerText.length > 0 || doc.docx.footerText.length > 0) && (
				<div className="rounded-lg border border-dashed border-high/50 p-3 text-xs text-ink-2">
					<p className="mb-1 font-medium text-high">Skipped: page header and footer</p>
					<p className="font-mono">{[...doc.docx.headerText, ...doc.docx.footerText].join(" · ")}</p>
				</div>
			)}
		</div>
	);
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-line/60 py-2.5 text-sm last:border-0">
			<dt className="text-ink-3">{label}</dt>
			<dd className="min-w-0 break-words">{children}</dd>
		</div>
	);
}

const Missing = () => <span className="text-critical/80">Not found</span>;

export function Fields({ parsed }: { parsed: Parsed }) {
	return (
		<dl className="rounded-lg border border-line bg-film-2 px-4">
			<Field label="Name">{parsed.name ?? <Missing />}</Field>
			<Field label="Email">{parsed.emails.join(", ") || <Missing />}</Field>
			<Field label="Phone">{parsed.phones.join(", ") || <Missing />}</Field>
			<Field label="Links">{parsed.links.join(", ") || <span className="text-ink-3">None</span>}</Field>
			<Field label="Sections">
				{parsed.sections.length ? (
					<span className="flex flex-wrap gap-1.5">
						{parsed.sections.map((s, i) => (
							<span
								// biome-ignore lint/suspicious/noArrayIndexKey: headings can repeat
								key={i}
								className={`rounded px-1.5 py-0.5 text-xs ${
									s.kind === "unknown" ? "bg-medium/15 text-medium" : "bg-glow/10 text-glow"
								}`}
								title={s.kind === "unknown" ? "Not a standard heading" : `Filed as ${s.kind}`}
							>
								{s.heading}
							</span>
						))}
					</span>
				) : (
					<Missing />
				)}
			</Field>
			<Field label="Experience">
				{parsed.experience.length ? (
					<ul className="flex flex-col gap-2">
						{parsed.experience.map((e, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: entries are static
							<li key={i}>
								<p>{e.title || <span className="text-medium">No title read</span>}</p>
								<p className="text-xs text-ink-3">
									{e.detail && <>{e.detail} · </>}
									{e.dates}
								</p>
							</li>
						))}
					</ul>
				) : (
					<Missing />
				)}
			</Field>
			<Field label="Education">
				{parsed.education.length ? (
					<ul className="flex flex-col gap-1">
						{parsed.education.map((e) => (
							<li key={e}>{e}</li>
						))}
					</ul>
				) : (
					<Missing />
				)}
			</Field>
			<Field label="Skills">
				{parsed.skills.length ? (
					<span className="flex flex-wrap gap-1.5">
						{parsed.skills.map((s) => (
							<span key={s} className="rounded bg-film-3 px-1.5 py-0.5 text-xs text-ink-2">
								{s}
							</span>
						))}
					</span>
				) : (
					<Missing />
				)}
			</Field>
		</dl>
	);
}
