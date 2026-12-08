import { RotateCcw } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { type ReactNode, useState } from "react";
import { LinkButton } from "../ui/Button";
import { Switch } from "../ui/Choice";
import { AnswerSheet } from "./AnswerSheet";
import { Legend } from "./Legend";
import type { SheetPage } from "./model";
import { OriginalPage } from "./OriginalPage";
import { Pager } from "./Pager";

/** A sheet with its page header, "what the robot saw / your original" switch, key and pager. */
export function SheetColumn({
	pages,
	page,
	onPage,
	read,
	onReplay,
	active,
	onPin,
	pinLabel,
	pdf,
	desktop,
	note,
	switchBelow,
	title,
}: {
	pages: SheetPage[];
	page: number;
	onPage: (p: number) => void;
	read?: number;
	onReplay?: () => void;
	active?: number | null;
	onPin?: (n: number) => void;
	pinLabel?: (n: number) => string;
	pdf?: PDFDocumentProxy | undefined;
	desktop: boolean;
	/** Shown instead of the switch, like "24 lines, read in order". */
	note?: ReactNode;
	switchBelow?: boolean;
	/** A heading to show beside the page count, on phones. */
	title?: string;
}) {
	const [view, setView] = useState<"saw" | "original">("saw");
	const current = pages[page - 1];
	if (!current) return null;
	const bridges = current.rows.some((r) => r.bridge);
	const skipped = current.images.length > 0;
	const showOriginal = view === "original" && pdf;

	const viewSwitch = pdf && (
		<Switch
			label="Which page to show"
			value={view}
			onChange={setView}
			wide={switchBelow}
			options={[
				{ value: "saw", label: "What the robot saw" },
				{ value: "original", label: "Your original" },
			]}
		/>
	);

	return (
		<div>
			{title ? (
				<div aria-hidden="true" className="mb-5 flex items-baseline justify-between gap-4">
					<p className="type-title text-graphite">{title}</p>
					<p className="text-[14px] font-semibold text-graphite">
						Page {page} of {pages.length}
					</p>
				</div>
			) : (
				<div className="mb-4 flex min-h-10 items-center justify-between gap-4">
					<p className="text-[15px] font-semibold text-graphite">
						Page {page} of {pages.length}
					</p>
					{note ?? (!switchBelow && viewSwitch)}
				</div>
			)}
			{showOriginal ? (
				<OriginalPage key={page} pdf={pdf} page={page} label={`Your original page ${page}`} />
			) : (
				<AnswerSheet
					page={current}
					read={read}
					active={active}
					onPin={onPin}
					pinLabel={pinLabel}
					small={!desktop}
					label={`Page ${page} as the robot read it: ${current.rows.length} lines${bridges ? ", read straight across two columns" : ""}${
						skipped ? ", with pictures it skipped" : ""
					}. Numbered pins mark each problem.`}
				/>
			)}
			{!showOriginal && (
				<div className="mt-5">
					<Legend bridges={bridges} skipped={skipped} />
				</div>
			)}
			{switchBelow && viewSwitch && <div className="mt-5">{viewSwitch}</div>}
			{(onReplay || pages.length > 1) && (
				<div className="mt-4 flex flex-col items-start gap-4">
					{onReplay && !showOriginal && (
						<LinkButton icon={RotateCcw} onClick={onReplay}>
							Replay the reading
						</LinkButton>
					)}
					<Pager page={page} pages={pages.length} onPage={onPage} />
				</div>
			)}
		</div>
	);
}
