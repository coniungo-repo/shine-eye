import { ArrowLeft, ArrowRight, Check, ChevronDown, FileCheck, Lock, Plus } from "lucide-react";
import { type ReactNode, useMemo, useRef, useState } from "react";
import type { Job as Posting } from "../job/job";
import { termsOf } from "../job/job";
import { missingFrom } from "../job/terms";
import { lineRef, plural } from "../lib/format";
import { Bubble } from "../ui/Bubble";
import { LinkButton, PrimaryButton, SecondaryButton } from "../ui/Button";
import { TagChip } from "../ui/Chip";
import { Switch } from "../ui/Choice";
import { AreaField, Field } from "../ui/Field";
import { type Draft, datesOf, emptyJob, emptySchool, type Job, type School, SECTIONS, type SectionKey, weights } from "./draft";
import { estimatePages, toPlain } from "./plain";
import { Preview } from "./Preview";

const from = (nums: number[] | undefined) => (nums?.filter(Boolean).length ? `from ${lineRef(nums.filter(Boolean))}` : undefined);

const INTRO: Record<SectionKey, { filled: string; scratch: string }> = {
	contact: {
		filled: "We filled this from what the robot read. Check each part, and write links out in full.",
		scratch: "How a recruiter reaches you. Write links out in full, not behind a word.",
	},
	summary: {
		filled: "Two or three lines a recruiter reads first. We kept what you wrote.",
		scratch: "Two or three lines: what you do, for how long, and the work you want next.",
	},
	experience: {
		filled: "We filled this from what the robot read. Line numbers show where each part came from, so you can check it.",
		scratch: "Your jobs, newest first. Put the dates on every one.",
	},
	education: {
		filled: "We filled this from what the robot read. Check the course, the school and the years.",
		scratch: "Your degrees, diplomas or school certificates, newest first.",
	},
	skills: {
		filled: "The skills the robot found. Add the ones the job asks for, by the name the job uses.",
		scratch: "The tools and skills the job asks for, by the name the job uses.",
	},
	certificates: {
		filled: "Certificates and courses, one per line.",
		scratch: "Certificates and courses, one per line, with the year.",
	},
};

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
	return (
		<label className="flex min-h-12 items-center gap-3 rounded-box text-[16px] text-graphite has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-mark">
			<input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
			<span
				aria-hidden="true"
				className={`flex size-[22px] items-center justify-center rounded-box ${checked ? "bg-mark text-sheet" : "border-[1.5px] border-graphite-3 bg-sheet"}`}
			>
				{checked && <Check size={16} strokeWidth={2.5} />}
			</span>
			{label}
		</label>
	);
}

function Card({ label, onRemove, children }: { label: string; onRemove?: (() => void) | undefined; children: ReactNode }) {
	return (
		<div className="rounded-box border border-dropout-line px-5 pt-3 pb-6">
			<div className="flex min-h-11 items-center justify-between">
				<p className="type-label">{label}</p>
				{onRemove && <LinkButton onClick={onRemove}>Remove</LinkButton>}
			</div>
			<div className="mt-2 space-y-5">{children}</div>
		</div>
	);
}

function Collapsed({ title, sub, onOpen }: { title: string; sub: string; onOpen: () => void }) {
	return (
		<button
			type="button"
			onClick={onOpen}
			aria-expanded={false}
			className="flex w-full items-center justify-between gap-4 rounded-box border border-dropout-line px-5 py-3.5 text-left hover:border-dropout"
		>
			<span className="min-w-0">
				<span className="block truncate text-[17px] leading-6 font-medium text-graphite">{title}</span>
				<span className="block truncate type-robot-ref text-graphite-2">{sub}</span>
			</span>
			<ChevronDown size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
		</button>
	);
}

function JobFields({ job, set, compact }: { job: Job; set: (j: Job) => void; compact: boolean }) {
	const still = compact ? "Still here" : "I still work here";
	return (
		<>
			<Field label="Job title" from={job.from?.title ? `from line ${job.from.title}` : undefined} value={job.title} onChange={(e) => set({ ...job, title: e.target.value })} autoComplete="organization-title" />
			<div className={compact ? "grid gap-5" : "grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-3"}>
				<Field label="Employer" from={job.from?.employer ? `line ${job.from.employer}` : undefined} value={job.employer} onChange={(e) => set({ ...job, employer: e.target.value })} autoComplete="organization" />
				<Field label="Town" from={job.town && job.from?.employer ? `line ${job.from.employer}` : undefined} value={job.town} onChange={(e) => set({ ...job, town: e.target.value })} />
			</div>
			<div className="grid grid-cols-2 gap-3">
				<Field label="Started" placeholder="Mar 2019" value={job.start} onChange={(e) => set({ ...job, start: e.target.value })} />
				{job.current ? (
					<div>
						<p className="mb-2 text-[15px] leading-5 font-semibold text-graphite">Ended</p>
						<Checkbox checked label={still} onChange={(v) => set({ ...job, current: v })} />
					</div>
				) : (
					<div>
						<Field label="Ended" placeholder="Feb 2022" value={job.end} onChange={(e) => set({ ...job, end: e.target.value })} />
						<div className="mt-1">
							<Checkbox checked={false} label={still} onChange={(v) => set({ ...job, current: v, end: "" })} />
						</div>
					</div>
				)}
			</div>
			<AreaField
				label="What you did"
				from={job.from?.points?.length ? lineRef(job.from.points) : undefined}
				value={job.points}
				onChange={(e) => set({ ...job, points: e.target.value })}
				hint="One line per point. Start each with what you did, and add a number where you have one."
				rows={5}
			/>
		</>
	);
}

function SchoolFields({ school, set }: { school: School; set: (s: School) => void }) {
	return (
		<>
			<Field label="Course or certificate" from={from(school.from)} placeholder="B.Sc. Accounting" value={school.course} onChange={(e) => set({ ...school, course: e.target.value })} />
			<Field label="School" placeholder="Eastgate University, Nsukka" value={school.school} onChange={(e) => set({ ...school, school: e.target.value })} />
			<div className="grid grid-cols-2 gap-3">
				<Field label="Started" placeholder="2014" value={school.start} onChange={(e) => set({ ...school, start: e.target.value })} />
				<Field label="Ended" placeholder="2018" value={school.end} onChange={(e) => set({ ...school, end: e.target.value })} />
			</div>
		</>
	);
}

export function Editor({
	draft,
	onChange,
	desktop,
	onMake,
	making,
	error,
	onCheckFile,
	posting = null,
}: {
	draft: Draft;
	onChange: (d: Draft) => void;
	desktop: boolean;
	onMake: () => void;
	making: boolean;
	error: string | null;
	onCheckFile: () => void;
	/** A job posting pasted on the results, to show what the draft doesn't mention yet. */
	posting?: Posting | null;
}) {
	const [current, setCurrent] = useState<SectionKey>("contact");
	const [openJob, setOpenJob] = useState<string | null>(draft.jobs[0]?.id ?? null);
	const [openSchool, setOpenSchool] = useState<string | null>(draft.schools[0]?.id ?? null);
	const [mode, setMode] = useState<"edit" | "preview">("edit");
	const [jobStep, setJobStep] = useState(0);
	const plain = useMemo(() => toPlain(draft), [draft]);
	const w = useMemo(() => weights(draft), [draft]);
	const filled = Boolean(draft.source);
	const index = SECTIONS.findIndex((s) => s.key === current);
	const nextSection = SECTIONS[index + 1];
	const prevSection = SECTIONS[index - 1];
	const set = (patch: Partial<Draft>) => onChange({ ...draft, ...patch });
	const top = useRef<HTMLDivElement>(null);

	const pages = estimatePages(plain);

	// What the job posting names that the draft doesn't mention anywhere yet.
	const notYet = useMemo(() => {
		if (!posting) return [];
		const text = [
			plain.name,
			...plain.contact,
			...plain.sections.flatMap((sec) => [sec.title, ...sec.blocks.flatMap((b) => Object.values(b).flat(2).filter((v): v is string => typeof v === "string"))]),
		].join("\n");
		return missingFrom(termsOf(posting), text);
	}, [posting, plain]);
	const addSkill = (label: string) => set({ skills: draft.skills.trim() ? `${draft.skills.trim().replace(/,\s*$/, "")}, ${label}` : label });

	const go = (key: SectionKey) => {
		const checked = draft.checked.includes(current) ? draft.checked : [...draft.checked, current];
		if (checked !== draft.checked) onChange({ ...draft, checked });
		setCurrent(key);
		setJobStep(0);
		if (!desktop) top.current?.scrollIntoView({ block: "start" });
	};

	const setJob = (j: Job) => set({ jobs: draft.jobs.map((x) => (x.id === j.id ? j : x)) });
	const setSchool = (s: School) => set({ schools: draft.schools.map((x) => (x.id === s.id ? s : x)) });
	const addJob = () => {
		const j = emptyJob();
		set({ jobs: [...draft.jobs, j] });
		setOpenJob(j.id);
		setJobStep(draft.jobs.length);
	};
	const addSchool = () => {
		const s = emptySchool();
		set({ schools: [...draft.schools, s] });
		setOpenSchool(s.id);
	};

	const abroad = draft.target === "abroad";
	const intro = INTRO[current][filled ? "filled" : "scratch"];
	const recovered = draft.recovered.includes(current);

	const jobs = (only?: number) =>
		draft.jobs.map((j, i) => {
			if (only !== undefined && i !== only) return null;
			const open = only !== undefined || openJob === j.id;
			const remove = draft.jobs.length > 1 ? () => set({ jobs: draft.jobs.filter((x) => x.id !== j.id) }) : undefined;
			return open ? (
				<Card key={j.id} label={`Job ${i + 1}`} onRemove={remove}>
					<JobFields job={j} set={setJob} compact={!desktop} />
				</Card>
			) : (
				<Collapsed
					key={j.id}
					title={[j.title, j.employer].filter(Boolean).join(", ") || `Job ${i + 1}`}
					sub={[datesOf(j.start, j.end, j.current), j.from?.title ? lineRef([j.from.title, ...(j.from.points ?? [])]) : ""].filter(Boolean).join(" · ")}
					onOpen={() => setOpenJob(j.id)}
				/>
			);
		});

	const form = (() => {
		switch (current) {
			case "contact":
				return (
					<div className="space-y-5">
						<Field label="Full name" from={from(draft.from.name)} value={draft.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" />
						<Field label="Email" type="email" from={from(draft.from.email)} value={draft.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" />
						<Field
							label="Phone"
							type="tel"
							from={from(draft.from.phone)}
							value={draft.phone}
							onChange={(e) => set({ phone: e.target.value })}
							autoComplete="tel"
							hint={abroad ? "With the country code, like +234 803 000 0000." : undefined}
						/>
						<Field label="Town" from={from(draft.from.town)} placeholder="Lagos, Nigeria" value={draft.town} onChange={(e) => set({ town: e.target.value })} />
						<AreaField
							label="Links"
							from={from(draft.from.links)}
							placeholder="linkedin.com/in/your-name"
							value={draft.links}
							onChange={(e) => set({ links: e.target.value })}
							hint="One per line, written out in full."
							rows={2}
						/>
						{draft.includePersonal && (
							<AreaField
								label="Personal details"
								value={draft.personal}
								onChange={(e) => set({ personal: e.target.value })}
								hint={abroad ? "Recruiters abroad don't expect these. Leave them out unless the job asks." : "One per line."}
								rows={3}
							/>
						)}
					</div>
				);
			case "summary":
				return <AreaField label="Summary" from={from(draft.from.summary)} value={draft.summary} onChange={(e) => set({ summary: e.target.value })} rows={5} />;
			case "experience":
				return <div className="space-y-4">{desktop ? jobs() : jobs(Math.min(jobStep, draft.jobs.length - 1))}</div>;
			case "education":
				return (
					<div className="space-y-4">
						{draft.schools.map((s, i) => {
							const remove = draft.schools.length > 1 ? () => set({ schools: draft.schools.filter((x) => x.id !== s.id) }) : undefined;
							return openSchool === s.id || draft.schools.length === 1 ? (
								<Card key={s.id} label={`School ${i + 1}`} onRemove={remove}>
									<SchoolFields school={s} set={setSchool} />
								</Card>
							) : (
								<Collapsed
									key={s.id}
									title={[s.course, s.school].filter(Boolean).join(", ") || `School ${i + 1}`}
									sub={[datesOf(s.start, s.end, false), s.from?.length ? lineRef(s.from) : ""].filter(Boolean).join(" · ")}
									onOpen={() => setOpenSchool(s.id)}
								/>
							);
						})}
					</div>
				);
			case "skills":
				return (
					<div className="space-y-6">
						<AreaField
							label="Skills"
							from={from(draft.from.skills)}
							value={draft.skills}
							onChange={(e) => set({ skills: e.target.value })}
							hint="Separate them with commas."
							rows={4}
						/>
						{notYet.length > 0 && (
							<section aria-labelledby="not-yet" className="rounded-box border border-dropout-line bg-sheet-tint px-4 py-4">
								<h3 id="not-yet" className="text-[15px] leading-5 font-semibold text-graphite">
									The job posting names these. Your CV doesn't mention them yet.
								</h3>
								<p className="mt-1 text-[14px] leading-5 text-graphite-2">Add one only if it's true for you. A person reads your CV after the robot does.</p>
								<ul className="mt-3 flex flex-wrap gap-2">
									{notYet.map((t) => (
										<li key={t.label}>
											<button
												type="button"
												onClick={() => addSkill(t.label)}
												className="inline-flex h-9 items-center gap-1.5 rounded-box border border-dropout-line bg-sheet px-3 text-[15px] leading-5 font-semibold text-graphite hover:border-mark"
											>
												<Plus size={15} strokeWidth={2} aria-hidden="true" />
												<span className="sr-only">Add </span>
												{t.label}
											</button>
										</li>
									))}
								</ul>
							</section>
						)}
					</div>
				);
			case "certificates":
				return (
					<AreaField
						label="Certificates"
						from={from(draft.from.certificates)}
						placeholder="ICAN Associate, 2021"
						value={draft.certificates}
						onChange={(e) => set({ certificates: e.target.value })}
						hint="One per line. Leave it empty if you have none: we'll leave the heading out."
						rows={4}
					/>
				);
		}
	})();

	const addButton =
		current === "experience" ? (
			<SecondaryButton icon={Plus} onClick={addJob}>
				Add a job
			</SecondaryButton>
		) : current === "education" ? (
			<SecondaryButton icon={Plus} onClick={addSchool}>
				Add a school
			</SecondaryButton>
		) : null;

	const leftOut = draft.leftOut.length > 0 && (
		<div className="mt-6">
			<h3 className="type-label">{abroad ? "Left out for abroad" : "Left out"}</h3>
			<p className="mt-2 text-[15px] leading-[22px] text-graphite-2">
				{draft.leftOut.map((x, i) => (i === 0 ? x.charAt(0).toUpperCase() + x.slice(1) : x)).join(", ")}.
			</p>
			{draft.personal && (
				<LinkButton onClick={() => { set({ includePersonal: !draft.includePersonal }); setCurrent("contact"); }}>
					{draft.includePersonal ? "Leave personal details out" : "Put personal details back"}
				</LinkButton>
			)}
		</div>
	);

	const saved = (
		<span className="flex items-center gap-1.5 text-[14px] leading-5 text-dropout-ink">
			<Lock size={15} strokeWidth={1.75} aria-hidden="true" />
			{desktop ? "Draft saved only in this browser" : "Saved in this browser"}
		</span>
	);

	const makeButton = (
		<PrimaryButton icon={FileCheck} onClick={onMake} disabled={making} className={desktop ? "" : "min-w-0 flex-1"}>
			{making ? "Making your CV…" : "Make it and check it"}
		</PrimaryButton>
	);

	const errorNote = error && (
		<p role="alert" className="mt-3 rounded-box border-[1.5px] border-blocker px-4 py-3 text-[15px] text-graphite">
			{error}
		</p>
	);

	const previewBlock = (
		<div>
			<div className="mb-4 flex items-baseline justify-between">
				<h2 className="type-label">Live preview</h2>
				<p className="text-[14px] text-graphite-2">
					{plural(pages, "page")} · one column
				</p>
			</div>
			<Preview plain={plain} current={current === "contact" ? null : current} contactCurrent={current === "contact"} />
			<p className="mt-4 text-[14px] leading-5 text-graphite-2">This is the only layout: one column, real text, standard headings. It is plain on purpose.</p>
		</div>
	);

	if (desktop) {
		const nav = (
			<nav aria-label="Sections">
				<div className="flex items-baseline justify-between border-b border-dropout-line pb-3">
					<h2 className="type-label">Sections</h2>
					<p className="text-[14px] text-graphite-2">
						{draft.checked.length} of {SECTIONS.length} checked
					</p>
				</div>
				<ul>
					{SECTIONS.map((s) => {
						const on = s.key === current;
						const state = on ? "current" : draft.checked.includes(s.key) ? "done" : "todo";
						const count = s.key === "experience" ? plural(draft.jobs.filter((j) => j.title || j.employer).length, "job") : "";
						return (
							<li key={s.key} className="border-b border-dropout-line">
								<button
									type="button"
									onClick={() => go(s.key)}
									aria-current={on ? "step" : undefined}
									className={`w-full px-3 pt-3 pb-2.5 text-left transition-colors ${on ? "bg-sheet-tint" : "hover:bg-sheet-tint/60"}`}
								>
									<span className="flex items-center gap-3">
										<Bubble state={state} />
										<span className={`flex-1 text-[16px] leading-6 ${on ? "font-semibold" : ""} text-graphite`}>{s.name}</span>
										{draft.recovered.includes(s.key) ? <TagChip>Recovered</TagChip> : count && on ? <span className="text-[14px] text-graphite-2">{count}</span> : null}
									</span>
									<span aria-hidden="true" className="mt-2 ml-[30px] block h-[3px] bg-graphite-3" style={{ width: `${Math.max(6, w[s.key] * 118)}px`, background: on ? "var(--color-mark)" : undefined }} />
								</button>
							</li>
						);
					})}
				</ul>
				<p className="mt-4 px-3 text-[14px] leading-5 text-graphite-2">Bars show how much of the page each section takes.</p>
				<div className="px-3">{leftOut}</div>
			</nav>
		);

		return (
			<main className="mx-auto max-w-[1248px] px-6 pt-8 pb-16">
				<div className="flex items-center justify-between gap-8 border-b border-dropout-line pb-6">
					<div>
						<h1 className="type-headline-phone text-graphite">{filled ? "Rebuild it plain" : "Start from scratch"}</h1>
						<p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-graphite-2">
							{draft.source ? (
								<span>
									Filled from what the robot read in <span className="type-robot text-graphite">{draft.source.fileName}</span>
								</span>
							) : (
								<span>Fill in each section. The preview is the page we make.</span>
							)}
							<span aria-hidden="true" className="h-4 w-px bg-dropout-line" />
							{saved}
						</p>
					</div>
					<div className="flex flex-col items-end">
						{makeButton}
						{errorNote}
					</div>
				</div>
				<div className="mt-8 grid grid-cols-[240px_minmax(0,456px)_440px] justify-between gap-8">
					{nav}
					<div>
						<div className="flex items-center gap-3">
							<h2 className="type-title text-[28px] leading-8 text-graphite">{SECTIONS[index]?.name}</h2>
							{recovered && <TagChip>Recovered</TagChip>}
						</div>
						<p className="mt-2 text-[15px] leading-6 text-graphite-2">
							{recovered ? "The robot lost this to your two columns. We found it by reading the page the way a person does. " : ""}
							{intro}
						</p>
						<div className="mt-6">{form}</div>
						<div className="mt-6 flex items-center justify-between gap-4">
							<span>{addButton}</span>
							{nextSection ? (
								<button type="button" onClick={() => go(nextSection.key)} className="link gap-2 font-semibold no-underline hover:underline">
									Next: {nextSection.name}
									<ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
								</button>
							) : (
								<button type="button" onClick={onMake} className="link font-semibold">
									Done? Make it and check it
								</button>
							)}
						</div>
						{!filled && (
							<p className="mt-10 border-t border-dropout-line pt-4 text-[15px] text-graphite-2">
								Have a CV file already?{" "}
								<LinkButton onClick={onCheckFile} className="font-semibold">
									Check it first
								</LinkButton>
							</p>
						)}
					</div>
					{previewBlock}
				</div>
			</main>
		);
	}

	// Phone: one section at a time, a bubble for each, and the next step in a bar at the bottom.
	const job = current === "experience" && draft.jobs.length > 1;
	const lastJob = jobStep >= draft.jobs.length - 1;
	const nextLabel = job && !lastJob ? `Next: job ${jobStep + 2}` : nextSection ? `Next: ${nextSection.name}` : null;
	const next = () => {
		if (job && !lastJob) setJobStep(jobStep + 1);
		else if (nextSection) go(nextSection.key);
	};
	const back = () => {
		if (job && jobStep > 0) setJobStep(jobStep - 1);
		else if (prevSection) go(prevSection.key);
	};

	return (
		<main ref={top} className="scroll-mt-4">
			<div className="border-b border-dropout-line px-6 pt-5 pb-4">
				<ol className="flex items-center" aria-label="Sections">
					{SECTIONS.map((s, i) => {
						const state = s.key === current ? "current" : draft.checked.includes(s.key) ? "done" : "todo";
						return (
							<li key={s.key} className={`flex items-center ${i < SECTIONS.length - 1 ? "flex-1" : ""}`}>
								<button type="button" onClick={() => go(s.key)} aria-label={`${s.name}${state === "done" ? ", checked" : ""}`} aria-current={state === "current" ? "step" : undefined} className="-m-3 shrink-0 p-3">
									<Bubble state={state} />
								</button>
								{i < SECTIONS.length - 1 && <span aria-hidden="true" className={`h-px flex-1 ${state === "done" ? "bg-mark" : "bg-dropout-line"}`} />}
							</li>
						);
					})}
				</ol>
				<div className="mt-3 flex items-center justify-between gap-3">
					<p className="text-[16px] font-semibold text-graphite">
						{index + 1} of {SECTIONS.length}: {SECTIONS[index]?.name}
					</p>
					{saved}
				</div>
			</div>
			<div className="px-6 pt-6 pb-8">
				<Switch
					label="Edit or preview"
					value={mode}
					onChange={setMode}
					wide
					options={[
						{ value: "edit", label: "Edit" },
						{ value: "preview", label: "Preview" },
					]}
				/>
				{mode === "edit" ? (
					<div className="mt-7">
						<div className="flex items-center gap-3">
							<h1 className="type-headline-phone text-graphite">
								{job ? `Job ${Math.min(jobStep, draft.jobs.length - 1) + 1} of ${draft.jobs.length}` : SECTIONS[index]?.name}
							</h1>
							{recovered && <TagChip>Recovered</TagChip>}
						</div>
						<p className="mt-2 text-[16px] leading-6 text-graphite-2">
							{recovered ? "The robot lost this to your two columns. We found it again. " : ""}
							{filled ? "Filled from what the robot read. Check each part." : INTRO[current].scratch}
						</p>
						<div className="mt-6">{form}</div>
						{addButton && <div className="mt-5">{addButton}</div>}
						{current === "contact" && leftOut}
					</div>
				) : (
					<div className="mt-6">{previewBlock}</div>
				)}
			</div>
			<div className="sticky bottom-0 z-10 flex gap-3 border-t border-dropout-line bg-sheet px-6 py-4">
				<button
					type="button"
					onClick={back}
					disabled={index === 0 && jobStep === 0}
					aria-label="Back"
					className="flex h-[52px] w-[60px] shrink-0 items-center justify-center rounded-box border-[1.5px] border-mark text-mark disabled:border-dropout-line disabled:text-graphite-3"
				>
					<ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
				</button>
				{nextLabel ? (
					<PrimaryButton onClick={next} className="min-w-0 flex-1 flex-row-reverse">
						<ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
						{nextLabel}
					</PrimaryButton>
				) : (
					makeButton
				)}
			</div>
			{errorNote && <div className="px-6 pb-6">{errorNote}</div>}
		</main>
	);
}
