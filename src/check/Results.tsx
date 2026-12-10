import { Copy, FileText } from "lucide-react";
import { useMemo, useState } from "react";
import type { Target } from "../core/types";
import { pace, useReading } from "../lib/hooks";
import { plural } from "../lib/format";
import { finishLine, verdict } from "../lib/verdict";
import type { Job } from "../job/job";
import { JobPanel } from "../job/JobPanel";
import { SheetColumn } from "../sheet/SheetColumn";
import { LinkButton, PrimaryButton, SecondaryButton } from "../ui/Button";
import { Tally } from "../ui/Tally";
import { FileStrip } from "./FileStrip";
import { Filed } from "./Filed";
import { FindingCard, FindingGroups } from "./Findings";
import { lineMarks } from "./marks";
import { RobotLines } from "./RobotLines";
import { pageOfLine, type Run } from "./run";
import { useCopy } from "./useCopy";

type Panel = "fix" | "read" | "filed" | "job";

export function Results({
	run,
	desktop,
	onTarget,
	onRebuild,
	onAnother,
	job,
	onJob,
}: {
	run: Run;
	desktop: boolean;
	onTarget: (t: Target) => void;
	onRebuild: () => void;
	onAnother: () => void;
	job: Job | null;
	onJob: (job: Job | null) => void;
}) {
	const { report, numbered, pages, analysis } = run;
	const lines = analysis.doc.lines;
	const v = verdict(report, run.target);
	const clean = v.tone === "clean";
	// A posting pasted before the check means the person came to compare, so start there.
	const [panel, setPanel] = useState<Panel>(() => (job ? "job" : clean ? "read" : "fix"));
	const [open, setOpen] = useState<Set<number>>(() => new Set(numbered[0] && !clean ? [1] : []));
	const [active, setActive] = useState<number | null>(null);
	const [page, setPage] = useState(1);
	const [replay, setReplay] = useState(-1);
	const [allLines, setAllLines] = useState(false);
	const [copied, copy] = useCopy();
	const read = useReading(lines.length, replay, pace(lines.length));
	const marks = useMemo(() => lineMarks(numbered), [numbered]);
	const replaying = read < lines.length;
	const shownPage = replaying ? pageOfLine(run, read + 1) : page;
	const copyText = () => copy(lines.map((l) => l.text).join("\n"));
	const titleOf = (n: number) => numbered[n - 1]?.finding.title ?? "";

	const toggle = (n: number) => {
		const next = new Set(open);
		if (next.has(n)) {
			next.delete(n);
			if (active === n) setActive(null);
		} else {
			next.add(n);
			setActive(n);
			const pin = numbered[n - 1]?.finding.pin;
			if (pin) setPage(pin.page);
		}
		setOpen(next);
	};

	const goToPin = (n: number) => {
		setActive(n);
		setOpen((o) => new Set(o).add(n));
		setPanel("fix");
		requestAnimationFrame(() => document.getElementById(`finding-${n}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
	};

	const actions = clean ? (
		<>
			<SecondaryButton onClick={onAnother} wide={!desktop}>
				Check another CV
			</SecondaryButton>
			<LinkButton onClick={onRebuild}>Rebuild it plain anyway</LinkButton>
		</>
	) : (
		<>
			<PrimaryButton icon={FileText} onClick={onRebuild} wide={!desktop}>
				Rebuild it plain
			</PrimaryButton>
			<LinkButton onClick={onAnother}>Check another CV</LinkButton>
		</>
	);

	const strip = (
		<FileStrip
			fileName={analysis.file.name}
			cells={[{ label: "Pages", value: analysis.doc.pageCount }]}
			target={run.target}
			onTarget={onTarget}
			desktop={desktop}
		/>
	);

	const sheet = (
		<SheetColumn
			pages={pages}
			page={shownPage}
			onPage={setPage}
			read={read}
			onReplay={() => setReplay((r) => Math.max(r, 0) + 1)}
			active={active}
			onPin={goToPin}
			pinLabel={(n) => `Problem ${n}: ${titleOf(n)}`}
			pdf={analysis.pdf}
			desktop={desktop}
			switchBelow={!desktop}
			{...(desktop ? {} : { title: "How it read the page" })}
		/>
	);

	const jobPanel = (
		<JobPanel
			run={run}
			job={job}
			onJob={onJob}
			onLine={(n) => {
				setPage(pageOfLine(run, n));
				if (!desktop) document.getElementById("read-page")?.parentElement?.scrollIntoView({ behavior: "smooth" });
			}}
			desktop={desktop}
		/>
	);

	const groups = (
		<FindingGroups
			numbered={numbered}
			passed={report.passed}
			target={run.target}
			open={open}
			active={active}
			onToggle={toggle}
			desktop={desktop}
		/>
	);

	const cleanSummary = clean && (
		<div className="space-y-4">
			{numbered.map((item) => (
				<FindingCard key={item.n} item={item} desktop={desktop} />
			))}
			<section className="rounded-box bg-pass-tint px-5 py-5">
				<h3 className="flex items-start gap-3 text-[19px] leading-6 font-semibold text-graphite">
					<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="mt-px shrink-0">
						<circle cx="11" cy="11" r="9.5" fill="none" stroke="var(--color-blue)" strokeWidth="1.5" />
						<path d="M7 11.2 L9.8 14 L15 8.6" fill="none" stroke="var(--color-blue)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
					{finishLine(report.findings)}
				</h3>
				<p className="mt-2 pl-[34px] text-[15px] leading-6 text-graphite-2">
					{plural(report.passed.length, "check")} passed: {report.passed.join(", ")}.
				</p>
			</section>
		</div>
	);

	const nextStep = !clean && (
		<section className={`border-t border-graphite ${desktop ? "mt-10 flex items-start justify-between gap-10 py-6" : "bg-sheet px-6 py-8"}`}>
			<div className="max-w-[400px]">
				<h3 className="type-title text-graphite">Get a version the robot reads cleanly</h3>
				<p className="mt-2 text-[15px] leading-6 text-graphite-2">
					We start from what the robot filed. You correct it, we make one plain page, then check it again in front of you.
				</p>
			</div>
			<div className={`flex flex-col gap-1 ${desktop ? "items-end" : "mt-6 items-center"}`}>
				<SecondaryButton onClick={onRebuild} wide={!desktop}>
					Rebuild it plain
				</SecondaryButton>
				<LinkButton icon={Copy} onClick={copyText}>
					{copied ? "Copied" : "Copy the robot's text"}
				</LinkButton>
			</div>
		</section>
	);

	// The robot's lines for the page on show.
	const pageRows = pages[page - 1]?.rows ?? [];
	const firstOnPage = pageRows[0]?.line ?? 1;
	const pageLines = lines.slice(firstOnPage - 1, firstOnPage - 1 + pageRows.length);
	const shownLines = allLines ? pageLines : pageLines.slice(0, 16);

	const readPanel = (
		<div className="space-y-6">
			<div className="flex items-start justify-between gap-6">
				<div>
					<h3 className="text-[18px] leading-6 font-semibold text-graphite">
						{pages.length > 1 ? `Page ${page}, in the order the robot read it` : "In the order the robot read it"}
					</h3>
					<p className="mt-1 text-[14px] leading-5 text-graphite-2">Line numbers match the marks on the sheet.</p>
				</div>
				<SecondaryButton icon={Copy} onClick={copyText}>
					{copied ? "Copied" : "Copy the text"}
				</SecondaryButton>
			</div>
			<div className="rounded-box border border-dropout-line py-3">
				<RobotLines lines={shownLines} from={firstOnPage} marks={marks} boxed={false} />
				{pageLines.length > 16 && (
					<div className="px-4 pl-[60px]">
						<LinkButton onClick={() => setAllLines(!allLines)}>
							{allLines ? "Show fewer lines" : `Show the other ${pageLines.length - 16} lines`}
						</LinkButton>
					</div>
				)}
			</div>
			{cleanSummary}
		</div>
	);

	if (desktop) {
		const tabs: { id: Panel; label: string; count?: string }[] = [
			{ id: "fix", label: "What to fix", count: String(numbered.length) },
			{ id: "read", label: "What the robot read", count: plural(lines.length, "line") },
			{ id: "filed", label: "What it filed" },
			{ id: "job", label: "Against a job" },
		];
		return (
			<main className="mx-auto max-w-[1248px] px-6 pt-9 pb-16">
				{strip}
				<div className="mt-8 flex items-end justify-between gap-10 border-b border-dropout-line pb-10">
					<div className="max-w-[700px]">
						<h1 className="type-headline text-graphite">{v.headline}</h1>
						<p className="mt-4 type-lead">{v.lead}</p>
						<div className="mt-5">
							<Tally report={report} />
						</div>
					</div>
					<div className="flex flex-col items-end gap-1">{actions}</div>
				</div>

				<div className="mt-8 grid grid-cols-[480px_minmax(0,672px)] justify-between gap-12">
					<div className="sticky top-6 self-start">{sheet}</div>
					<div>
						<div role="tablist" aria-label="Results" className="flex gap-8 border-b border-dropout-line">
							{tabs.map((t) => {
								const on = panel === t.id;
								return (
									<button
										key={t.id}
										id={`tab-${t.id}`}
										type="button"
										role="tab"
										aria-selected={on}
										aria-controls={`panel-${t.id}`}
										onClick={() => setPanel(t.id)}
										className={`relative flex h-12 items-center gap-2 text-[16px] ${on ? "font-semibold text-graphite" : "text-graphite-2 hover:text-graphite"}`}
									>
										{t.label}
										{t.count && <span className="text-[14px] font-normal text-graphite-2">{t.count}</span>}
										{on && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-[3px] bg-mark" />}
									</button>
								);
							})}
						</div>
						<div id={`panel-${panel}`} role="tabpanel" aria-labelledby={`tab-${panel}`} className="pt-8">
							{panel === "fix" && (clean ? cleanSummary : groups)}
							{panel === "fix" && nextStep}
							{panel === "read" && readPanel}
							{panel === "filed" && <Filed parsed={analysis.parsed} />}
							{panel === "job" && jobPanel}
						</div>
					</div>
				</div>
			</main>
		);
	}

	// Phone: verdict, the robot's own words near the first problem, the sheet, then the findings.
	const first = numbered[0]?.finding;
	const focus = first?.evidence?.line ?? first?.lines[0] ?? 1;
	const start = allLines ? 1 : Math.max(1, Math.min(focus - 1, lines.length - 3));
	const excerpt = allLines ? lines : lines.slice(start - 1, start + 3);
	const why =
		first?.id === "columns" ? "This is where your two columns ran into each other." : first ? "This is where the first problem is." : "";

	return (
		<main>
			<div className="px-6 pt-6 pb-8">
				{strip}
				<h1 className="mt-7 type-headline-phone text-graphite">{v.headline}</h1>
				<p className="mt-3 type-body text-[17px] leading-[27px] text-graphite-2">{v.lead}</p>
				<div className="mt-5">
					<Tally report={report} />
				</div>
				<div className="mt-6 flex flex-col items-center gap-1">{actions}</div>
			</div>

			{job && (
				<section className="border-t border-dropout-line bg-sheet-tint px-6 py-8" aria-label="Against a job">
					{jobPanel}
				</section>
			)}

			<section className="border-t border-dropout-line bg-sheet-tint px-6 py-8" aria-labelledby="robot-read">
				<h2 id="robot-read" className="type-title text-graphite">
					What the robot read
				</h2>
				<p className="mt-1 text-[15px] leading-6 text-graphite-2">
					{allLines ? `All ${lines.length} lines.` : `Lines ${start} to ${start + excerpt.length - 1} of ${lines.length}.`} {why}
				</p>
				<div className="mt-4">
					<RobotLines lines={excerpt} from={start} marks={marks} tint pins={false} />
				</div>
				<div className="mt-2 flex items-center justify-between">
					<LinkButton onClick={() => setAllLines(!allLines)}>{allLines ? "Show fewer lines" : `Show all ${lines.length} lines`}</LinkButton>
					<LinkButton onClick={copyText}>{copied ? "Copied" : "Copy the text"}</LinkButton>
				</div>
			</section>

			<section className="border-t border-dropout-line px-6 py-8" aria-labelledby="read-page">
				<h2 id="read-page" className="sr-only">
					How it read the page
				</h2>
				{sheet}
			</section>

			<section className="border-t border-dropout-line px-6 py-8" aria-label="What to fix">
				{clean ? cleanSummary : groups}
			</section>
			{!job && (
				<section className="border-t border-dropout-line bg-sheet-tint px-6 py-8" aria-label="Against a job">
					{jobPanel}
				</section>
			)}
			{nextStep}
		</main>
	);
}
