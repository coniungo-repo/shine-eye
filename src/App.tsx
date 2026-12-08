import { useCallback, useMemo, useRef, useState } from "react";
import { PageXray } from "./components/PageXray";
import { Fields, Issues, RobotText, Verdict } from "./components/Panels";
import { type Analysis, analyzeFile, report } from "./core/analyze";
import type { Target } from "./core/types";

type Base = Omit<Analysis, "report">;

function TargetToggle({ value, onChange }: { value: Target; onChange: (t: Target) => void }) {
	const opt = (t: Target, label: string) => (
		<button
			type="button"
			aria-pressed={value === t}
			onClick={() => onChange(t)}
			className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
				value === t ? "bg-film-3 text-ink shadow-inner" : "text-ink-3 hover:text-ink-2"
			}`}
		>
			{label}
		</button>
	);
	return (
		<div className="inline-flex items-center gap-1 rounded-lg border border-line bg-film-2 p-1">
			{opt("abroad", "Applying abroad or remote")}
			{opt("nigeria", "Applying in Nigeria")}
		</div>
	);
}

function Dropzone({ onFile, busy }: { onFile: (f: File) => void; busy: boolean }) {
	const input = useRef<HTMLInputElement>(null);
	const [over, setOver] = useState(false);
	return (
		<button
			type="button"
			onClick={() => input.current?.click()}
			onDragOver={(e) => {
				e.preventDefault();
				setOver(true);
			}}
			onDragLeave={() => setOver(false)}
			onDrop={(e) => {
				e.preventDefault();
				setOver(false);
				const f = e.dataTransfer.files[0];
				if (f) onFile(f);
			}}
			className={`group relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
				over ? "border-glow bg-glow/5" : "border-line hover:border-ink-3"
			}`}
		>
			{busy && <span className="scanline" />}
			<span className="text-lg font-medium">{busy ? "Scanning…" : "Drop your resume here"}</span>
			<span className="text-sm text-ink-3">PDF or Word (.docx) · or click to choose a file</span>
			<input
				ref={input}
				type="file"
				accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
				className="hidden"
				onChange={(e) => {
					const f = e.target.files?.[0];
					if (f) onFile(f);
					e.target.value = "";
				}}
			/>
		</button>
	);
}

export default function App() {
	const [base, setBase] = useState<Base | null>(null);
	const [target, setTarget] = useState<Target>("abroad");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [tab, setTab] = useState<"text" | "fields">("text");

	const onFile = useCallback(async (file: File) => {
		setBusy(true);
		setError(null);
		try {
			const result = await analyzeFile(file);
			setBase((prev) => {
				prev?.pdf?.loadingTask.destroy();
				return result;
			});
			setTab("text");
			requestAnimationFrame(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Something went wrong reading that file.");
		} finally {
			setBusy(false);
		}
	}, []);

	const onSample = useCallback(
		async (name: string) => {
			const res = await fetch(`/samples/${name}`);
			onFile(new File([await res.blob()], name));
		},
		[onFile],
	);

	const rep = useMemo(() => (base ? report(base.doc, base.parsed, target) : null), [base, target]);

	return (
		<div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 pt-8 pb-20 sm:px-8">
			<header className="flex items-center justify-between">
				<a href="/" className="flex items-center gap-2 font-semibold tracking-tight">
					<span className="grid size-6 place-items-center rounded bg-glow/15 text-[13px] text-glow">✕</span>
					Resume X-ray
				</a>
				<span className="text-xs text-ink-3">Free · no sign-up · runs in your browser</span>
			</header>

			<section className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
				<div className="flex flex-col gap-5">
					<h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">
						See your resume the way a hiring robot does.
					</h1>
					<p className="max-w-xl text-lg leading-relaxed text-pretty text-ink-2">
						Applicant tracking systems pull the text out of your file and try to sort it into fields. Fancy layouts,
						icons and text boxes can scramble it. Upload your resume to see exactly what comes out, and what to fix.
					</p>
					<p className="flex items-center gap-2 text-sm text-ink-3">
						<span className="size-1.5 rounded-full bg-pass" />
						Your file never leaves your device. Nothing is uploaded or stored.
					</p>
				</div>
				<div className="flex flex-col gap-4">
					<Dropzone onFile={onFile} busy={busy} />
					<div className="flex flex-col items-center gap-3">
						<TargetToggle value={target} onChange={setTarget} />
						<p className="text-xs text-ink-3">
							No resume handy? Try an example:{" "}
							<button type="button" className="text-ink-2 underline underline-offset-2 hover:text-ink" onClick={() => onSample("two-column-example.pdf")}>
								two-column
							</button>{" "}
							or{" "}
							<button type="button" className="text-ink-2 underline underline-offset-2 hover:text-ink" onClick={() => onSample("one-column-example.pdf")}>
								one-column
							</button>
						</p>
					</div>
					{error && (
						<p role="alert" className="rounded-lg border border-critical/40 bg-critical/10 px-4 py-3 text-sm text-critical">
							{error}
						</p>
					)}
				</div>
			</section>

			{base && rep && (
				<section id="results" className="flex scroll-mt-6 flex-col gap-8">
					<div className="flex flex-col gap-1 border-t border-line pt-8">
						<p className="font-mono text-xs text-ink-3">{base.doc.fileName}</p>
						<Verdict report={rep} />
					</div>

					<div className="grid gap-8 lg:grid-cols-2">
						<div className="flex flex-col gap-6">
							{base.pdf && base.doc.pages ? (
								base.doc.pages.map((p, i) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: pages are static
									<PageXray key={`${base.doc.fileName}-${i}`} pdf={base.pdf!} layout={p} pageNumber={i + 1} />
								))
							) : (
								<Issues report={rep} />
							)}
						</div>
						<div className="flex flex-col gap-6">
							<div className="flex flex-col gap-3">
								<div role="tablist" className="flex gap-5 border-b border-line text-sm">
									{(
										[
											["text", "What the robot reads"],
											["fields", "What it filed"],
										] as const
									).map(([id, label]) => (
										<button
											key={id}
											type="button"
											role="tab"
											aria-selected={tab === id}
											onClick={() => setTab(id)}
											className={`-mb-px border-b-2 pb-2 transition-colors ${
												tab === id ? "border-glow text-ink" : "border-transparent text-ink-3 hover:text-ink-2"
											}`}
										>
											{label}
										</button>
									))}
								</div>
								{tab === "text" ? <RobotText doc={base.doc} /> : <Fields parsed={base.parsed} />}
							</div>
							{base.pdf && <Issues report={rep} />}
						</div>
					</div>
				</section>
			)}

			<footer className="flex flex-col gap-3 border-t border-line pt-8 text-sm leading-relaxed text-ink-3">
				<p className="max-w-3xl">
					<span className="text-ink-2">An honest note:</span> no tool can give you a real “ATS score”. Every system
					parses differently, and most don't auto-reject on formatting. What does go wrong is predictable: columns,
					tables, text boxes, icons, headers and unusual headings scramble the text. This tool shows you what a simple
					parser gets, so you can fix the parts that break.
				</p>
				<p>Free for everyone, forever. No account, no paywall, no tracking.</p>
			</footer>
		</div>
	);
}
