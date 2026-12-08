import type { ReactNode } from "react";
import type { Target } from "../core/types";
import { InlineRadios } from "../ui/Choice";
import { TARGETS } from "./targets";


function Cell({ label, children, last }: { label: string; children: ReactNode; last?: boolean }) {
	return (
		<div className={`px-4 py-3 ${last ? "" : "border-r border-dropout-line"}`}>
			<p className="type-label">{label}</p>
			<div className="mt-1">{children}</div>
		</div>
	);
}

/** The file's header strip: its name, pages, and what it was checked for. */
export function FileStrip({
	fileLabel = "File",
	fileName,
	cells,
	target,
	onTarget,
	desktop,
}: {
	fileLabel?: string;
	fileName: string;
	cells: { label: string; value: ReactNode }[];
	target?: Target;
	onTarget?: ((t: Target) => void) | undefined;
	desktop: boolean;
}) {
	const name = <p className="type-robot truncate text-[15px] leading-6 text-graphite">{fileName}</p>;
	const checked =
		target &&
		(onTarget ? (
			<fieldset>
				<legend className="sr-only">Checked for</legend>
				<InlineRadios name="strip-target" value={target} options={TARGETS} onChange={onTarget} stack={!desktop} />
			</fieldset>
		) : (
			<p className="flex min-h-9 items-center gap-2.5 text-[15px] font-semibold">
				<span aria-hidden="true" className="size-[18px] rounded-full bg-mark" />
				{TARGETS.find((t) => t.value === target)?.label}
			</p>
		));

	if (desktop) {
		return (
			<div className="inline-flex max-w-full rounded-box border border-dropout-line">
				<Cell label={fileLabel}>{name}</Cell>
				{cells.map((c, i) => (
					<Cell key={c.label} label={c.label} last={!target && i === cells.length - 1}>
						<div className="text-[15px] leading-6">{c.value}</div>
					</Cell>
				))}
				{target && (
					<Cell label="Checked for" last>
						<div className="-my-1.5">{checked}</div>
					</Cell>
				)}
			</div>
		);
	}
	return (
		<div className="rounded-box border border-dropout-line">
			<div className="flex">
				<div className="min-w-0 flex-1">
					<Cell label={fileLabel}>{name}</Cell>
				</div>
				{cells.map((c) => (
					<div key={c.label} className="shrink-0 border-l border-dropout-line">
						<Cell label={c.label} last>
							<div className="text-[15px] leading-6">{c.value}</div>
						</Cell>
					</div>
				))}
			</div>
			{target && (
				<div className="border-t border-dropout-line px-4 pt-3 pb-1.5">
					<p className="type-label">Checked for</p>
					<div className="mt-1">{checked}</div>
				</div>
			)}
		</div>
	);
}
