import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import type { Run } from "../check/run";
import { FiledChips } from "../check/Filed";
import { FileStrip } from "../check/FileStrip";
import { FindingCard } from "../check/Findings";
import { lineMarks } from "../check/marks";
import { RobotLines } from "../check/RobotLines";
import type { Level } from "../core/types";
import { plural } from "../lib/format";
import { finishLine, verdict } from "../lib/verdict";
import { SheetColumn } from "../sheet/SheetColumn";
import { LinkButton, PrimaryButton, SecondaryButton } from "../ui/Button";
import { type Cell, compare } from "./compare";

const INK: Record<Level, string> = { serious: "text-serious", worth: "text-fix", small: "text-minor" };

function CellText({ cell, after }: { cell: Cell; after?: boolean }) {
	if (cell.level) return <span className={INK[cell.level]}>{cell.text}</span>;
	return <span className={after ? "font-semibold text-blue" : "text-graphite-2"}>{cell.text}</span>;
}

/** The PDF we made, read back by the same robot, next to the old file. */
export function Export({
	made,
	before,
	desktop,
	onPdf,
	onWord,
	onBack,
}: {
	made: Run;
	before: Run | null;
	desktop: boolean;
	onPdf: () => void;
	onWord: () => void;
	onBack: () => void;
}) {
	const [page, setPage] = useState(1);
	const [showLines, setShowLines] = useState(false);
	const rows = compare(before, made);
	const lines = made.analysis.doc.lines;
	const v = verdict(made.report, made.target);
	const marks = useMemo(() => lineMarks(made.numbered), [made.numbered]);
	const findings = made.report.findings;
	const lead =
		v.tone === "clean"
			? findings.length
				? `We read the PDF we just made. One column, in order, with every section filed where it belongs. ${finishLine(findings)}.`
				: `We read the PDF we just made. One column, in order, with every section filed where it belongs. All ${made.report.checks} checks passed.`
			: `We read the PDF we just made. ${findings.length === 1 ? "One thing is" : `${findings.length} things are`} still worth fixing, listed below. Go back to editing, then make it again.`;

	const actions = (
		<div className={`flex flex-col gap-3 ${desktop ? "w-[280px] items-stretch" : "items-stretch"}`}>
			<PrimaryButton icon={Download} onClick={onPdf} wide>
				Download the PDF
			</PrimaryButton>
			<SecondaryButton onClick={onWord} wide>
				Download Word (.docx)
			</SecondaryButton>
			<div className="flex justify-center">
				<LinkButton onClick={onBack}>Back to editing</LinkButton>
			</div>
		</div>
	);

	const stacked = (
		<section aria-labelledby="before-after">
			<h2 id="before-after" className="border-b border-graphite pb-3 type-title text-graphite">
				{before ? "Before and after" : "What the robot found"}
			</h2>
			<ul>
				{rows.map((r) => (
					<li key={r.label} className="border-b border-dropout-line py-4">
						<p className="text-[16px] leading-6 text-graphite">{r.label}</p>
						<dl className="mt-2 grid grid-cols-2 gap-4">
							{before && r.before && (
								<div>
									<dt className="type-label">Your old file</dt>
									<dd className="mt-1 text-[15px] leading-6">
										<CellText cell={r.before} />
									</dd>
								</div>
							)}
							<div>
								<dt className="type-label">This one</dt>
								<dd className="mt-1 text-[15px] leading-6">
									<CellText cell={r.after} after />
								</dd>
							</div>
						</dl>
					</li>
				))}
			</ul>
		</section>
	);

	const table = !desktop ? (
		stacked
	) : (
		<section aria-labelledby="before-after">
			<table className="w-full border-collapse text-left">
				<caption className="sr-only">Before and after</caption>
				<thead>
					<tr className="border-b border-graphite">
						<th scope="col" className="pb-3 align-bottom">
							<span id="before-after" className="type-title text-graphite">
								{before ? "Before and after" : "What the robot found"}
							</span>
						</th>
						{before && (
							<th scope="col" className="w-[30%] pb-3 align-bottom type-label">
								Your old file
							</th>
						)}
						<th scope="col" className="w-[26%] pb-3 align-bottom type-label">
							This one
						</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((r) => (
						<tr key={r.label} className="border-b border-dropout-line">
							<th scope="row" className="py-4 pr-4 text-[16px] leading-6 font-normal text-graphite">
								{r.label}
							</th>
							{before && <td className="py-4 pr-4 text-[15px] leading-6">{r.before && <CellText cell={r.before} />}</td>}
							<td className="py-4 text-[15px] leading-6">
								<CellText cell={r.after} after />
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	);

	const filed = (
		<section aria-labelledby="filed" className="mt-10">
			<h2 id="filed" className="type-title text-graphite">
				What the robot filed
			</h2>
			<div className="mt-4">
				<FiledChips parsed={made.analysis.parsed} />
			</div>
			<div className="mt-4">
				<LinkButton onClick={() => setShowLines(!showLines)}>
					{showLines ? "Hide the lines" : `See all ${lines.length} lines the robot read`}
				</LinkButton>
			</div>
			{showLines && (
				<div className="mt-3">
					<RobotLines lines={lines} from={1} marks={marks} />
				</div>
			)}
		</section>
	);

	const left = findings.length > 0 && (
		<section aria-labelledby="still" className="mt-10 space-y-3">
			<h2 id="still" className="type-title text-graphite">
				Still to fix
			</h2>
			{made.numbered.map((item) => (
				<FindingCard key={item.n} item={item} desktop={desktop} />
			))}
		</section>
	);

	const sheet = (
		<SheetColumn
			pages={made.pages}
			page={page}
			onPage={setPage}
			desktop={desktop}
			note={<p className="text-[14px] text-graphite-2">{plural(lines.length, "line")}, read in order</p>}
		/>
	);

	const strip = (
		<FileStrip
			fileLabel="We made"
			fileName={made.analysis.file.name}
			cells={[{ label: "Pages", value: made.analysis.doc.pageCount }]}
			target={made.target}
			desktop={desktop}
		/>
	);

	if (desktop) {
		return (
			<main className="mx-auto max-w-[1248px] px-6 pt-9 pb-16">
				<div className="flex items-start justify-between gap-12 border-b border-dropout-line pb-10">
					<div className="max-w-[720px]">
						{strip}
						<h1 className="mt-12 type-headline text-graphite">{v.headline}</h1>
						<p className="mt-4 type-lead">{lead}</p>
					</div>
					<div className="pt-[86px]">{actions}</div>
				</div>
				<div className="mt-9 grid grid-cols-[480px_minmax(0,672px)] justify-between gap-12">
					{sheet}
					<div className="pt-[52px]">
						{table}
						{left}
						{filed}
					</div>
				</div>
			</main>
		);
	}
	return (
		<main className="px-6 pt-6 pb-12">
			{strip}
			<h1 className="mt-7 type-headline-phone text-graphite">{v.headline}</h1>
			<p className="mt-3 type-body text-[17px] leading-[27px] text-graphite-2">{lead}</p>
			<div className="mt-6">{actions}</div>
			<div className="mt-10">{table}</div>
			{left}
			<div className="mt-10">{sheet}</div>
			{filed}
		</main>
	);
}
