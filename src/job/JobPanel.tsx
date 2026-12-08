import { Lock, Plus, X } from "lucide-react";
import { type FormEvent, type ReactNode, useMemo, useState } from "react";
import type { Run } from "../check/run";
import { lineRef, plural } from "../lib/format";
import { LinkButton, SecondaryButton } from "../ui/Button";
import { AreaField, Field } from "../ui/Field";
import { addTerm, type Job, MIN_POSTING, newJob, removeTerm, termsOf } from "./job";
import { compareTerms, type TermResult } from "./terms";

/** A term, with a button to take it out of the comparison. */
function TermChip({ label, tone, onRemove }: { label: string; tone: "found" | "fix" | "missing"; onRemove: () => void }) {
	const style = tone === "found" ? "bg-pass-tint text-graphite" : tone === "fix" ? "bg-fix-tint text-graphite" : "bg-minor-tint text-graphite";
	return (
		<span className={`inline-flex h-9 items-center gap-1 rounded-box pr-1 pl-3 text-[15px] leading-5 font-semibold ${style}`}>
			{label}
			<button
				type="button"
				onClick={onRemove}
				aria-label={`Take ${label} out`}
				className="inline-flex size-7 items-center justify-center rounded-inset text-graphite-2 hover:bg-sheet hover:text-graphite"
			>
				<X size={15} strokeWidth={2} aria-hidden="true" />
			</button>
		</span>
	);
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
	return (
		<section className="border-t border-dropout-line pt-5">
			<h3 className="text-[18px] leading-6 font-semibold text-graphite">{title}</h3>
			{note && <p className="mt-1 text-[15px] leading-6 text-graphite-2">{note}</p>}
			<div className="mt-4">{children}</div>
		</section>
	);
}

/** The posting box, shown before there's a posting and when changing it. */
function PostingForm({ initial, onDone, onCancel }: { initial: string; onDone: (posting: string) => void; onCancel?: () => void }) {
	const [text, setText] = useState(initial);
	const ready = text.trim().length >= MIN_POSTING;
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				if (ready) onDone(text);
			}}
			className="space-y-4"
		>
			<AreaField
				label="Job posting"
				rows={8}
				value={text}
				onChange={(e) => setText(e.target.value)}
				placeholder="Paste the whole posting, including what they're looking for."
				hint="Read on this device. It's never uploaded."
			/>
			<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
				<SecondaryButton type="submit" disabled={!ready} className="disabled:border-graphite-3 disabled:text-graphite-3">
					Compare with my CV
				</SecondaryButton>
				{onCancel && <LinkButton onClick={onCancel}>Cancel</LinkButton>}
			</div>
		</form>
	);
}

/** Compare what the robot read with the skills, tools and qualifications a job posting names. */
export function JobPanel({
	run,
	job,
	onJob,
	onLine,
	desktop,
}: {
	run: Run;
	job: Job | null;
	onJob: (job: Job | null) => void;
	/** Show a robot line on the sheet. */
	onLine: (line: number) => void;
	desktop: boolean;
}) {
	const [editing, setEditing] = useState(false);
	const [extra, setExtra] = useState("");
	const { analysis, report } = run;

	const results = useMemo(() => {
		if (!job) return [];
		const tangled = new Set(report.findings.filter((f) => f.cause === "columns").flatMap((f) => f.lines));
		return compareTerms(termsOf(job), analysis.doc.lines, analysis.human, tangled);
	}, [job, analysis, report]);

	if (!job || editing) {
		return (
			<div className="space-y-5">
				<div>
					<h3 className="type-title text-graphite">Compare with a job</h3>
					<p className="mt-2 type-body text-graphite-2">
						Paste a job posting. We pick out the skills, tools and qualifications it names, then show which ones the robot can find in your CV, and
						where.
					</p>
				</div>
				<PostingForm
					initial={job?.posting ?? ""}
					onDone={(posting) => {
						onJob(job && posting.trim() === job.posting ? job : newJob(posting));
						setEditing(false);
					}}
					{...(job ? { onCancel: () => setEditing(false) } : {})}
				/>
			</div>
		);
	}

	const missing = results.filter((r) => r.status === "missing");
	const hard = results.filter((r) => r.status === "tangled" || r.status === "split");
	const found = results.filter((r) => r.status === "found");
	const remove = (label: string) => onJob(removeTerm(job, label));
	const add = (e: FormEvent) => {
		e.preventDefault();
		if (!extra.trim()) return;
		onJob(addTerm(job, extra));
		setExtra("");
	};

	const lineButton = (r: TermResult) =>
		r.lines.length > 0 && (
			<LinkButton onClick={() => r.lines[0] && onLine(r.lines[0])} className="type-robot-ref">
				{lineRef(r.lines)}
			</LinkButton>
		);

	const summary = results.length
		? `This posting names ${plural(results.length, "skill, tool or qualification", "skills, tools or qualifications")}. The robot finds ${found.length} of them cleanly in your CV.`
		: "We couldn't pick out any skills, tools or qualifications in this posting. Add the ones it asks for below.";

	return (
		<div className="space-y-6">
			<div className={`flex gap-4 ${desktop ? "items-start justify-between" : "flex-col"}`}>
				<div className="max-w-[520px]">
					<h3 className="type-title text-graphite">Against this job</h3>
					<p className="mt-2 type-body text-graphite-2">{summary}</p>
				</div>
				<div className="flex shrink-0 gap-5">
					<LinkButton onClick={() => setEditing(true)}>Change the posting</LinkButton>
					<LinkButton onClick={() => onJob(null)}>Clear</LinkButton>
				</div>
			</div>

			{missing.length > 0 && (
				<Group title="Not in your CV" note="Add one only if it's true for you. A person reads your CV after the robot does.">
					<div className="flex flex-wrap gap-2">
						{missing.map((r) => (
							<TermChip key={r.term.label} label={r.term.label} tone="missing" onRemove={() => remove(r.term.label)} />
						))}
					</div>
				</Group>
			)}

			{hard.length > 0 && (
				<Group title="In your CV, but the robot reads it wrong" note="A recruiter searching for these may not find you.">
					<ul className="space-y-4">
						{hard.map((r) => (
							<li key={r.term.label} className="flex flex-col gap-2">
								<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
									<TermChip label={r.term.label} tone="fix" onRemove={() => remove(r.term.label)} />
									{lineButton(r)}
								</div>
								<p className="text-[15px] leading-6 text-graphite-2">
									{r.status === "split"
										? "A person reading your columns can see it, but the robot reads the words apart, so a search for it misses."
										: "The robot read it, but stitched to a line from your other column, so it may not be filed with your skills."}
								</p>
							</li>
						))}
					</ul>
					<p className="mt-4 text-[15px] leading-6 text-graphite">
						<strong className="font-semibold">To fix:</strong> use one column. Rebuild it plain does this for you.
					</p>
				</Group>
			)}

			{found.length > 0 && (
				<Group title="The robot finds these">
					<ul className="flex flex-wrap gap-x-5 gap-y-3">
						{found.map((r) => (
							<li key={r.term.label} className="flex items-center gap-2">
								<TermChip label={r.term.label} tone="found" onRemove={() => remove(r.term.label)} />
								{lineButton(r)}
							</li>
						))}
					</ul>
				</Group>
			)}

			<form onSubmit={add} className={`flex gap-3 border-t border-dropout-line pt-5 ${desktop ? "items-end" : "flex-col"}`}>
				<Field
					label="Something we missed?"
					value={extra}
					onChange={(e) => setExtra(e.target.value)}
					placeholder="A skill or tool from the posting"
					className="flex-1"
				/>
				<SecondaryButton type="submit" icon={Plus} disabled={!extra.trim()}>
					Add
				</SecondaryButton>
			</form>

			<p className="flex items-start gap-2 text-[14px] leading-5 text-graphite-2">
				<Lock size={15} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-dropout-ink" />
				This matches words, not experience. It can't tell how good a fit you are, only whether the robot can find what the posting names.
			</p>
		</div>
	);
}
