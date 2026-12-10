import { AlertCircle, ArrowRight, FileUp, Lock } from "lucide-react";
import { type DragEvent, type ReactNode, useRef, useState } from "react";
import type { FileProblem } from "../core/analyze";
import type { Target } from "../core/types";
import type { Job } from "../job/job";
import { JobStep } from "../job/JobStep";
import { EXAMPLE } from "../sheet/example";
import { AnswerSheet } from "../sheet/AnswerSheet";
import { Legend } from "../sheet/Legend";
import { LinkButton, PrimaryButton } from "../ui/Button";
import { ChoiceCards } from "../ui/Choice";
import { TARGETS } from "./targets";
import { PROBLEM } from "./problems";

export interface Problem {
	problem: Exclude<FileProblem, "locked">;
	fileName: string;
}

const ACCEPT = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function Step({ n, label, children, tint }: { n: number; label: string; children: ReactNode; tint?: boolean }) {
	return (
		<section className={`px-6 py-6 lg:px-6 ${tint ? "bg-sheet-tint lg:bg-transparent" : ""}`}>
			<h2 className="mb-4 flex items-center gap-4">
				<span className="flex size-7 shrink-0 items-center justify-center rounded-box border-[1.5px] border-dropout text-[16px] font-medium text-dropout-ink">
					{n}
				</span>
				<span className="type-label">{label}</span>
			</h2>
			<div className="lg:pl-11">{children}</div>
		</section>
	);
}

export function Home({
	desktop,
	target,
	onTarget,
	onFile,
	busy,
	problem,
	onScratch,
	onExample,
	job,
	onJob,
}: {
	desktop: boolean;
	target: Target;
	onTarget: (t: Target) => void;
	onFile: (f: File) => void;
	busy: boolean;
	problem: Problem | null;
	onScratch: () => void;
	onExample: () => void;
	job: Job | null;
	onJob: (job: Job | null) => void;
}) {
	const input = useRef<HTMLInputElement>(null);
	const [over, setOver] = useState(false);
	const pick = () => input.current?.click();
	const drop = (e: DragEvent) => {
		e.preventDefault();
		setOver(false);
		const f = e.dataTransfer.files[0];
		if (f) onFile(f);
	};
	const said = problem ? PROBLEM[problem.problem] : null;

	const fileInput = (
		<input
			ref={input}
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
	);

	const yourCv = said ? (
		<div>
			<div role="alert" className="rounded-box border-[1.5px] border-blocker bg-sheet p-5">
				<p className="flex items-start gap-3 type-row text-graphite">
					<AlertCircle size={22} strokeWidth={1.75} className="mt-px shrink-0 text-blocker" aria-hidden="true" />
					{said.title}
				</p>
				<p className="mt-2 truncate type-robot text-graphite-2">{problem?.fileName}</p>
				<p className="mt-2 type-body text-graphite-2">{said.body}</p>
			</div>
			<PrimaryButton icon={FileUp} onClick={pick} wide={!desktop} className="mt-4" disabled={busy}>
				Choose another file
			</PrimaryButton>
			<p className="mt-3 text-center text-[15px] text-graphite-2 lg:text-left">PDF or Word (.docx), up to 10 MB</p>
		</div>
	) : (
		<div
			onDragOver={(e) => {
				e.preventDefault();
				setOver(true);
			}}
			onDragLeave={() => setOver(false)}
			onDrop={drop}
			className={`flex flex-col items-center rounded-box border-[1.5px] px-6 py-9 text-center transition-colors ${
				over ? "border-solid border-mark bg-sheet" : "border-dashed border-dropout bg-sheet-tint"
			}`}
		>
			{desktop && <p className="mb-4 text-[19px] leading-6 font-semibold text-graphite">Drop your CV here</p>}
			<PrimaryButton icon={FileUp} onClick={pick} disabled={busy} wide={!desktop}>
				{busy ? "Opening your CV…" : desktop ? "Choose a file" : "Choose your CV"}
			</PrimaryButton>
			<p className="mt-4 text-[15px] text-graphite-2">PDF or Word (.docx), up to 10 MB</p>
		</div>
	);

	const form = (
		<div className={desktop ? "rounded-box border border-dropout-line" : ""}>
			<Step n={1} label="Where are you applying?">
				<ChoiceCards
					name="target"
					value={target}
					onChange={onTarget}
					stack={!desktop}
					legend={<span className="sr-only">Where are you applying?</span>}
					options={TARGETS.map((t) => ({ value: t.value, label: t.value === "abroad" ? "Abroad or remote" : "In Nigeria", note: t.note }))}
				/>
			</Step>
			<div className="border-t border-dropout-line" />
			<Step n={2} label="The job (optional)">
				<JobStep job={job} onJob={onJob} desktop={desktop} />
			</Step>
			<div className="border-t border-dropout-line" />
			<Step n={3} label="Your CV" tint>
				{fileInput}
				{yourCv}
				<p className={`mt-4 flex items-center gap-2 text-[14px] leading-5 text-dropout-ink ${desktop ? "" : "justify-center"}`}>
					<Lock size={15} strokeWidth={1.75} aria-hidden="true" />
					{desktop ? "Your file is read on this device. It is never uploaded." : "Read on this phone. Never uploaded."}
				</p>
			</Step>
		</div>
	);

	const scratch = desktop ? (
		<p className="flex flex-wrap items-center gap-x-2 text-[15px] text-graphite-2">
			No CV file yet?
			<LinkButton onClick={onScratch} className="font-semibold">
				Start one from scratch
			</LinkButton>
		</p>
	) : (
		// On a phone the example sits far below, so offer it here too.
		<div className="flex flex-col items-center gap-2 text-[15px] text-graphite-2">
			<p className="flex flex-wrap items-center justify-center gap-x-2">
				Just looking?
				<LinkButton onClick={onExample} disabled={busy} className="font-semibold">
					Check an example CV
				</LinkButton>
			</p>
			<p className="flex flex-wrap items-center justify-center gap-x-2">
				No CV file yet?
				<LinkButton onClick={onScratch} className="font-semibold">
					Start one from scratch
				</LinkButton>
			</p>
		</div>
	);

	const example = (
		<aside aria-labelledby="example-label">
			<div className="mb-4 flex items-baseline justify-between gap-4">
				<h2 id="example-label" className="type-label">
					What you'll see
				</h2>
				<p className="text-[14px] text-graphite-2">A fictional two-column CV</p>
			</div>
			<AnswerSheet
				page={EXAMPLE}
				small={!desktop}
				label="An example answer sheet. A two-column CV where the robot read straight across both columns, with seven numbered problems."
			/>
			<div className="mt-6">
				<Legend bridges skipped long />
			</div>
			<p className="mt-6 text-[15px] text-graphite-2">
				<LinkButton icon={ArrowRight} onClick={onExample} disabled={busy} className="font-semibold">
					Check this example CV
				</LinkButton>
			</p>
		</aside>
	);

	if (desktop) {
		return (
			<main className="mx-auto grid max-w-[1248px] grid-cols-[minmax(0,640px)_480px] justify-between gap-20 px-6 pt-14 pb-10">
				<div>
					<h1 className="type-display text-graphite">Shine your eye before you apply.</h1>
					<p className="mt-6 max-w-[560px] type-lead">
						See your CV the way a hiring robot reads it: the order it reads in, the words it pulls out, and what to fix. Then rebuild it
						plain and watch us check it again.
					</p>
					<div className="mt-8">{form}</div>
					<div className="mt-6">{scratch}</div>
				</div>
				<div className="pt-2">{example}</div>
			</main>
		);
	}
	return (
		<main>
			<div className="px-6 pt-8 pb-2">
				<h1 className="type-display-phone text-graphite">Shine your eye before you apply.</h1>
				<p className="mt-4 type-body text-[17px] leading-[27px] text-graphite-2">
					See your CV the way a hiring robot reads it, and what to fix. Then rebuild it plain and check it again.
				</p>
			</div>
			{form}
			<div className="border-t border-dropout-line px-6 py-4">{scratch}</div>
			<div className="border-t border-dropout-line px-6 py-8">{example}</div>
		</main>
	);
}
