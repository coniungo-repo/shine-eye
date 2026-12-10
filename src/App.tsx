import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Home, type Problem } from "./check/Home";
import { Locked } from "./check/Locked";
import { Reading } from "./check/Reading";
import { Results } from "./check/Results";
import { makeRun, type Run } from "./check/run";
import { Scanned } from "./check/Scanned";
import { analyzeFile, FileError, screenFile } from "./core/analyze";
import type { Target } from "./core/types";
import { type Job, loadJob, saveJob } from "./job/job";
import { useIsDesktop, useTab } from "./lib/hooks";
import { download } from "./lib/download";
import { type Draft, draftFrom, emptyDraft, loadDraft, saveDraft } from "./rebuild/draft";
import { Editor } from "./rebuild/Editor";
import { Export } from "./rebuild/Export";
import { fileBase, type Plain, toPlain } from "./rebuild/plain";
import { Footer } from "./ui/Footer";
import { TopBar } from "./ui/TopBar";

type CheckView =
	| { kind: "home"; problem: Problem | null }
	| { kind: "reading"; run: Run }
	| { kind: "results"; run: Run }
	| { kind: "scanned"; run: Run }
	| { kind: "locked"; fileName: string };

type RebuildView = { kind: "editor" } | { kind: "export"; made: Run; blob: Blob; plain: Plain };

const ACCEPT = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const TITLES: Record<string, string> = {
	home: "Shine Eye: see your CV the way a hiring robot reads it",
	reading: "Reading your CV · Shine Eye",
	results: "What the robot read · Shine Eye",
	scanned: "The robot can't read this file · Shine Eye",
	locked: "This PDF is locked · Shine Eye",
	editor: "Rebuild it plain · Shine Eye",
	export: "Your plain CV, checked · Shine Eye",
};

export default function App() {
	const desktop = useIsDesktop();
	const [tab, setTab] = useTab();
	const [target, setTarget] = useState<Target>("abroad");
	const [check, setCheck] = useState<CheckView>({ kind: "home", problem: null });
	const [busy, setBusy] = useState(false);
	const [draft, setDraftState] = useState<Draft | null>(() => loadDraft());
	const [source, setSource] = useState<Run | null>(null);
	const [rebuild, setRebuild] = useState<RebuildView>({ kind: "editor" });
	const [making, setMaking] = useState(false);
	const [makeError, setMakeError] = useState<string | null>(null);
	const picker = useRef<HTMLInputElement>(null);
	const [job, setJobState] = useState<Job | null>(() => loadJob());
	const setJob = useCallback((j: Job | null) => {
		setJobState(j);
		saveJob(j);
	}, []);

	const setDraft = useCallback((d: Draft) => {
		setDraftState(d);
		saveDraft(d);
	}, []);

	// The Rebuild tab always has a draft to show, even on a first visit. It's saved on the first change.
	const [blank] = useState(() => emptyDraft());
	const shown = draft ?? { ...blank, target };

	// Each new screen starts at the top, with its heading focused for screen readers.
	const view = tab === "check" ? check.kind : rebuild.kind;
	useEffect(() => {
		document.title = TITLES[view] ?? TITLES.home ?? "";
		window.scrollTo({ top: 0 });
		const h = document.querySelector<HTMLElement>("main h1");
		if (h && view !== "home") {
			h.tabIndex = -1;
			h.focus({ preventScroll: true });
		}
	}, [view]);

	/** Runs the fictional two-column sample through the check, as if it were dropped in. */
	const onExample = async () => {
		const name = "two-column-example.pdf";
		try {
			const res = await fetch(`/samples/${name}`);
			if (!res.ok) throw new Error(String(res.status));
			await onFile(new File([await res.blob()], name, { type: "application/pdf" }));
		} catch {
			setCheck({ kind: "home", problem: { problem: "unreadable", fileName: name } });
		}
	};

	const onFile = async (file: File) => {
		const problem = screenFile(file);
		if (problem) {
			setCheck({ kind: "home", problem: { problem: problem.problem as Problem["problem"], fileName: file.name } });
			return;
		}
		setBusy(true);
		try {
			const analysis = await analyzeFile(file);
			const run = makeRun(analysis, target);
			setCheck(run.report.blocked ? { kind: "scanned", run } : { kind: "reading", run });
		} catch (error) {
			if (error instanceof FileError && error.problem === "locked") setCheck({ kind: "locked", fileName: file.name });
			else
				setCheck({
					kind: "home",
					problem: { problem: error instanceof FileError ? (error.problem as Problem["problem"]) : "unreadable", fileName: file.name },
				});
		} finally {
			setBusy(false);
		}
		setTab("check");
	};

	const chooseFile = () => picker.current?.click();
	const goHome = () => {
		setCheck({ kind: "home", problem: null });
		setTab("check");
	};

	const startRebuild = (run: Run) => {
		setDraft(
			draftFrom({
				human: run.analysis.human,
				robotKinds: run.analysis.parsed.sections.map((s) => s.kind),
				robotName: run.analysis.parsed.name,
				report: run.report,
				fileName: run.analysis.file.name,
				target: run.target,
			}),
		);
		setSource(run);
		setRebuild({ kind: "editor" });
		setMakeError(null);
		setTab("rebuild");
	};

	const startScratch = () => {
		if (!draft || draft.source) setDraft(emptyDraft(target));
		setSource(null);
		setRebuild({ kind: "editor" });
		setTab("rebuild");
	};

	const make = async () => {
		const draft = shown;
		setMaking(true);
		setMakeError(null);
		try {
			const plain = toPlain(draft);
			const { makePdf } = await import("./rebuild/pdf");
			const blob = await makePdf(plain);
			const file = new File([blob], `${fileBase(draft)}.pdf`, { type: "application/pdf" });
			const made = makeRun(await analyzeFile(file), draft.target);
			setRebuild({ kind: "export", made, blob, plain });
		} catch {
			setMakeError("We couldn't make the PDF. Try again, and if it keeps happening, download your draft as Word instead.");
		} finally {
			setMaking(false);
		}
	};

	const before = source && shown.source?.fileName === source.analysis.file.name ? makeRun(source.analysis, shown.target) : null;

	let body: ReactNode = null;
	if (tab === "check") {
		if (check.kind === "home")
			body = (
				<Home desktop={desktop} target={target} onTarget={setTarget} onFile={onFile} busy={busy} problem={check.problem} onScratch={startScratch} onExample={onExample} job={job} onJob={setJob} />
			);
		else if (check.kind === "reading")
			body = (
				<Reading
					run={check.run}
					desktop={desktop}
					onDone={() => setCheck((c) => (c.kind === "reading" ? { kind: "results", run: c.run } : c))}
					onStop={goHome}
				/>
			);
		else if (check.kind === "results")
			body = (
				<Results
					run={check.run}
					desktop={desktop}
					onTarget={(t) => {
						setTarget(t);
						setCheck({ kind: "results", run: makeRun(check.run.analysis, t) });
					}}
					onRebuild={() => startRebuild(check.run)}
					onAnother={goHome}
					job={job}
					onJob={setJob}
				/>
			);
		else if (check.kind === "scanned") body = <Scanned run={check.run} desktop={desktop} onScratch={startScratch} onChoose={chooseFile} />;
		else body = <Locked fileName={check.fileName} desktop={desktop} onChoose={chooseFile} onScratch={startScratch} />;
	} else {
		if (rebuild.kind === "editor")
			body = (
				<Editor
					draft={shown}
					onChange={setDraft}
					desktop={desktop}
					onMake={make}
					making={making}
					error={makeError}
					onCheckFile={goHome}
					posting={job}
				/>
			);
		else
			body = (
				<Export
					made={rebuild.made}
					before={before}
					desktop={desktop}
					onPdf={() => download(rebuild.blob, rebuild.made.analysis.file.name)}
					onWord={async () => {
						const { makeDocx } = await import("./rebuild/docx");
						download(await makeDocx(rebuild.plain), `${fileBase(shown)}.docx`);
					}}
					onBack={() => setRebuild({ kind: "editor" })}
				/>
			);
	}

	return (
		<div className="flex min-h-dvh flex-col">
			<a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:bg-sheet focus:px-3 focus:py-2">
				Skip to the page
			</a>
			<TopBar tab={tab} desktop={desktop} onTab={(t) => t === "rebuild" && rebuild.kind === "export" && setRebuild({ kind: "editor" })} />
			<div id="main" className="flex-1">
				{body}
			</div>
			<Footer desktop={desktop} />
			<input
				ref={picker}
				type="file"
				accept={ACCEPT}
				className="sr-only"
				tabIndex={-1}
				aria-hidden="true"
				onChange={(e) => {
					const f = e.target.files?.[0];
					e.target.value = "";
					if (f) onFile(f);
				}}
			/>
		</div>
	);
}
