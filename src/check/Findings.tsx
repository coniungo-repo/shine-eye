import { ChevronDown, CircleCheck } from "lucide-react";
import { useState } from "react";
import type { Finding, Level, Target } from "../core/types";
import { LEVEL_NAME, lineRef } from "../lib/format";
import { groupNote } from "../lib/verdict";
import type { Numbered } from "../sheet/model";
import { LevelChip } from "../ui/Chip";
import { Marked } from "../ui/Marked";
import { Pin } from "../ui/Pin";

const LEVELS: Level[] = ["serious", "worth", "small"];

function FindingBody({ f, desktop }: { f: Finding; desktop: boolean }) {
	return (
		<div className={desktop ? "pr-8 pb-6 pl-9" : "pb-6 pl-[34px]"}>
			<p className="type-body text-graphite-2">{f.explain}</p>
			{f.evidence && (
				<figure className="mt-4 rounded-box border border-dropout-line bg-sheet-tint px-4 py-3">
					<figcaption className="type-label">What the robot read, line {f.evidence.line}</figcaption>
					<p className="mt-1.5 type-robot-quote break-words text-mark">
						<Marked text={f.evidence.text} mark={f.evidence.mark} />
					</p>
				</figure>
			)}
			{f.examples && f.examples.length > 0 && (
				<ul className="mt-4 space-y-1 rounded-box border border-dropout-line bg-sheet-tint px-4 py-3">
					{f.examples.map((e) => (
						<li key={e} className="type-robot break-all text-graphite">
							{e}
						</li>
					))}
				</ul>
			)}
			<p className="mt-4 type-body text-graphite">
				<strong className="font-semibold">To fix:</strong> {f.fix}
			</p>
		</div>
	);
}

function FindingRow({
	item,
	open,
	active,
	onToggle,
	desktop,
}: {
	item: Numbered;
	open: boolean;
	active: boolean;
	onToggle: () => void;
	desktop: boolean;
}) {
	const { n, finding: f } = item;
	const ref = lineRef(f.lines, f.where === "top" && !desktop ? "top of page" : f.where);
	const body = `finding-${n}-body`;
	return (
		<li id={`finding-${n}`} className={`scroll-mt-6 border-b border-dropout-line transition-colors ${active && !open ? "bg-minor-tint" : ""}`}>
			<h4>
				<button
					type="button"
					aria-expanded={open}
					aria-controls={body}
					onClick={onToggle}
					className={
						desktop
							? "grid min-h-[60px] w-full grid-cols-[24px_108px_minmax(0,1fr)_auto_20px] items-center gap-x-3 py-2 text-left"
							: "grid w-full grid-cols-[22px_minmax(0,1fr)_20px] items-start gap-x-3 py-4 text-left"
					}
				>
					<Pin n={n} active={active} small={!desktop} />
					{desktop ? (
						<>
							<span>
								<LevelChip level={f.level} />
							</span>
							<span className="text-[17px] leading-6 font-medium text-graphite">{f.title}</span>
							<span className="min-w-[72px] text-right type-robot-ref text-graphite-2">{ref}</span>
						</>
					) : (
						<span>
							<span className="block text-[17px] leading-6 font-medium text-graphite">{f.title}</span>
							<span className="mt-2 flex items-center gap-3">
								<LevelChip level={f.level} />
								<span className="type-robot-ref text-graphite-2">{ref}</span>
							</span>
						</span>
					)}
					<ChevronDown
						size={20}
						strokeWidth={1.75}
						aria-hidden="true"
						className={`text-graphite transition-transform duration-200 ${open ? "rotate-180" : ""} ${desktop ? "" : "mt-0.5"}`}
					/>
				</button>
			</h4>
			<div id={body} hidden={!open}>
				{open && <FindingBody f={f} desktop={desktop} />}
			</div>
		</li>
	);
}

export function PassedRow({ passed, desktop }: { passed: string[]; desktop: boolean }) {
	const [open, setOpen] = useState(false);
	if (!passed.length) return null;
	return (
		<div className="border-b border-dropout-line">
			<button
				type="button"
				aria-expanded={open}
				onClick={() => setOpen(!open)}
				className={`grid w-full items-start gap-x-3 py-4 text-left ${desktop ? "grid-cols-[24px_minmax(0,1fr)_20px]" : "grid-cols-[22px_minmax(0,1fr)_20px]"}`}
			>
				<CircleCheck size={22} strokeWidth={1.5} className="mt-px text-blue" aria-hidden="true" />
				<span className="type-body text-graphite-2">
					<strong className="font-semibold text-blue">{passed.length} passed:</strong> {passed.join(" · ")}
				</span>
				<ChevronDown
					size={20}
					strokeWidth={1.75}
					aria-hidden="true"
					className={`mt-0.5 text-graphite transition-transform duration-200 ${open ? "rotate-180" : ""}`}
				/>
			</button>
			{open && (
				<ul className={`grid gap-2 pb-5 ${desktop ? "grid-cols-2 pl-9" : "pl-[34px]"}`}>
					{passed.map((p) => (
						<li key={p} className="flex items-center gap-2.5 text-[15px] text-graphite">
							<span aria-hidden="true" className="size-2 rounded-full bg-blue" />
							{p}
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

/** Findings grouped Serious, Worth fixing, Small, with the cause beside each group. */
export function FindingGroups({
	numbered,
	passed,
	target,
	open,
	active,
	onToggle,
	desktop,
}: {
	numbered: Numbered[];
	passed: string[];
	target: Target;
	open: Set<number>;
	active: number | null;
	onToggle: (n: number) => void;
	desktop: boolean;
}) {
	const findings = numbered.map((x) => x.finding);
	const groups = LEVELS.map((level) => ({ level, items: numbered.filter((x) => x.finding.level === level) })).filter((g) => g.items.length);
	return (
		<div className="space-y-10">
			{groups.map((g, gi) => {
				const note = groupNote(g.level, findings, target);
				const last = gi === groups.length - 1;
				return (
					<section key={g.level} aria-labelledby={`group-${g.level}`}>
						<div className={`border-b border-dropout-line pb-3 ${desktop ? "flex items-baseline justify-between gap-4" : ""}`}>
							<h3 id={`group-${g.level}`} className="type-title text-graphite">
								{LEVEL_NAME[g.level]}
							</h3>
							{note && <p className={`text-[14px] leading-5 text-graphite-2 ${desktop ? "" : "mt-1"}`}>{note}</p>}
						</div>
						<ul>
							{g.items.map((item) => (
								<FindingRow
									key={item.n}
									item={item}
									open={open.has(item.n)}
									active={active === item.n}
									onToggle={() => onToggle(item.n)}
									desktop={desktop}
								/>
							))}
						</ul>
						{last && <PassedRow passed={passed} desktop={desktop} />}
					</section>
				);
			})}
			{!groups.length && <PassedRow passed={passed} desktop={desktop} />}
		</div>
	);
}

/** A finding shown on its own as a card, for clean results. */
export function FindingCard({ item, desktop }: { item: Numbered; desktop: boolean }) {
	const { n, finding: f } = item;
	return (
		<article className="rounded-box border border-dropout-line px-4 py-4 lg:px-5">
			<h3 className="flex flex-wrap items-center gap-3">
				<Pin n={n} small={!desktop} />
				<LevelChip level={f.level} />
				<span className="text-[17px] leading-6 font-medium text-graphite">{f.title}</span>
			</h3>
			<p className="mt-3 type-body text-graphite-2 lg:pl-[36px]">
				{f.explain} <strong className="font-semibold text-graphite">To fix:</strong> <span className="text-graphite">{f.fix}</span>
			</p>
		</article>
	);
}
