import { useEffect, useMemo } from "react";
import { pace, useReading } from "../lib/hooks";
import { plural } from "../lib/format";
import { AnswerSheet } from "../sheet/AnswerSheet";
import { Bubble } from "../ui/Bubble";
import { LinkButton } from "../ui/Button";
import { FileStrip } from "./FileStrip";
import { pageOfLine, type Run } from "./run";

/** The one authored motion: the robot reads the page, line by line, then we go to the results. */
export function Reading({ run, desktop, onDone, onStop }: { run: Run; desktop: boolean; onDone: () => void; onStop: () => void }) {
	const lines = run.analysis.doc.lines;
	const total = lines.length;
	const read = useReading(total, 0, pace(total));
	const reading = read < total;

	useEffect(() => {
		if (reading) return;
		const t = window.setTimeout(onDone, 700);
		return () => window.clearTimeout(t);
	}, [reading, onDone]);

	const pageNo = pageOfLine(run, Math.min(read + 1, total));
	const page = run.pages[pageNo - 1];
	const kind = run.analysis.doc.kind === "pdf" ? "PDF" : "Word";
	const now = useMemo(
		() => {
			const start = Math.max(0, Math.min(read, total - 1) - 3);
			return lines.slice(start, Math.min(read + 1, total)).map((l, i) => ({ n: start + i + 1, text: l.text }));
		},
		[lines, read, total],
	);

	const steps = [
		{ title: "Opened the file", note: `${kind}, ${plural(run.analysis.doc.pageCount, "page")}`, state: "done" as const },
		{ title: "Pulled out the text", note: plural(total, "line"), state: "done" as const },
		{
			title: "Working out the reading order",
			note: reading ? `line ${read + 1} of ${total}` : `${total} of ${total}`,
			mono: reading,
			state: reading ? ("current" as const) : ("done" as const),
		},
		{ title: `Running ${run.report.checks} checks`, note: reading ? "next" : "now", state: reading ? ("todo" as const) : ("current" as const) },
	];

	const stepList = (
		<ol className="border-t border-dropout-line" aria-live="polite">
			{steps.map((s) => (
				<li
					key={s.title}
					className={`flex h-[60px] items-center gap-4 border-b border-dropout-line px-4 ${s.state === "current" ? "bg-minor-tint" : ""}`}
				>
					<Bubble state={s.state} />
					<span className={`flex-1 type-row ${s.state === "todo" ? "font-normal text-graphite-2" : "text-graphite"}`}>{s.title}</span>
					<span className={s.mono ? "type-robot-ref text-graphite" : "text-[14px] text-graphite-2"}>{s.note}</span>
				</li>
			))}
		</ol>
	);

	const robotNow = (
		<section aria-label="What the robot is reading now">
			<h2 className="mb-3 type-label">What the robot is reading now</h2>
			<div className="rounded-box border border-dropout-line bg-sheet-tint px-5 py-4">
				{now.map((l, i) => {
					const last = i === now.length - 1;
					return (
						<p key={l.n} className={`flex gap-4 type-robot-quote ${last ? "text-mark" : "text-graphite-2"}`}>
							<span className="w-6 shrink-0 text-right text-[13px] text-dropout-ink">{l.n}</span>
							<span className="min-w-0 truncate">
								{l.text}
								{last && reading && (
									<span aria-hidden="true" className="ml-1 inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] animate-[caret-blink_1s_steps(1)_infinite] bg-mark" />
								)}
							</span>
						</p>
					);
				})}
			</div>
		</section>
	);

	const sheet = page && (
		<div>
			<div className="mb-4 flex items-baseline justify-between">
				<p className="text-[15px] font-semibold">
					Page {pageNo} of {run.pages.length}
				</p>
				<p className="type-robot-ref text-graphite-2">
					line {Math.min(read + 1, total)} of {total}
				</p>
			</div>
			<AnswerSheet page={page} read={read} small={!desktop} label={`The robot reading page ${pageNo}, line ${read + 1} of ${total}.`} />
		</div>
	);

	const strip = (
		<FileStrip
			fileName={run.analysis.file.name}
			cells={[{ label: "Pages", value: run.analysis.doc.pageCount }]}
			target={run.target}
			desktop={desktop}
		/>
	);

	if (desktop) {
		return (
			<main className="mx-auto max-w-[1248px] px-6 pt-9 pb-16">
				{strip}
				<div className="mt-8 flex items-end justify-between gap-8 border-b border-dropout-line pb-9">
					<div>
						<h1 className="type-headline text-graphite">Reading your CV, line by line.</h1>
						<p className="mt-3 type-lead">This happens on your device, so it takes a few seconds on a slow phone.</p>
					</div>
					<LinkButton onClick={onStop}>Stop and choose another file</LinkButton>
				</div>
				<div className="mt-9 grid grid-cols-[480px_minmax(0,672px)] justify-between gap-12">
					{sheet}
					<div className="space-y-9 pt-[38px]">
						{stepList}
						{robotNow}
					</div>
				</div>
			</main>
		);
	}
	return (
		<main className="px-6 pt-6 pb-12">
			{strip}
			<h1 className="mt-7 type-headline-phone text-graphite">Reading your CV, line by line.</h1>
			<p className="mt-3 type-body text-graphite-2">This happens on your phone, so it can take a few seconds.</p>
			<div className="mt-6 -mx-6">{stepList}</div>
			<div className="mt-6">{robotNow}</div>
			<div className="mt-8">{sheet}</div>
			<div className="mt-6 flex justify-center">
				<LinkButton onClick={onStop}>Stop and choose another file</LinkButton>
			</div>
		</main>
	);
}
