import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import type { Run } from "./run";
import { OriginalPage } from "../sheet/OriginalPage";
import { LinkButton, PrimaryButton } from "../ui/Button";
import { FileStrip } from "./FileStrip";

function Option({ letter, title, children }: { letter: string; title: string; children: ReactNode }) {
	return (
		<section className="border-b border-dropout-line py-6" aria-labelledby={`option-${letter}`}>
			<h2 id={`option-${letter}`} className="flex items-center gap-4 type-title text-graphite">
				<span className="flex size-7 shrink-0 items-center justify-center rounded-box border-[1.5px] border-dropout text-[16px] font-medium tracking-normal text-dropout-ink">
					{letter}
				</span>
				{title}
			</h2>
			<div className="mt-2 pl-11">{children}</div>
		</section>
	);
}

/** A file with no text in it: a scan, a phone photo, or a flattened export. */
export function Scanned({ run, desktop, onScratch, onChoose }: { run: Run; desktop: boolean; onScratch: () => void; onChoose: () => void }) {
	const { analysis } = run;
	const pictures = analysis.doc.pages?.reduce((n, p) => n + p.imageCount, 0) ?? 0;
	const pdf = analysis.pdf;

	const head = (
		<>
			<FileStrip
				fileName={analysis.file.name}
				cells={[
					{ label: "Pages", value: analysis.doc.pageCount },
					{ label: "Text found", value: <span className="type-robot text-[15px] text-blocker">0 lines</span> },
				]}
				desktop={desktop}
			/>
			<h1 className={`mt-7 text-graphite ${desktop ? "type-headline" : "type-headline-phone"}`}>The robot can't read any of this.</h1>
			<p className={`mt-4 max-w-[680px] ${desktop ? "type-lead" : "type-body text-[17px] leading-[27px] text-graphite-2"}`}>
				Your CV is saved as a picture of a page, so there are no words to pull out. Scans, phone photos and some design apps do this. It is
				quick to fix.
			</p>
		</>
	);

	const sheet = pdf && (
		<div>
			<div className="mb-4 flex items-baseline justify-between">
				<p className="text-[15px] font-semibold">Page 1 of {analysis.doc.pageCount}</p>
				<p className="text-[14px] text-graphite-2">{pictures ? `${pictures === 1 ? "1 picture" : `${pictures} pictures`}, no text` : "No text"}</p>
			</div>
			<OriginalPage pdf={pdf} page={1} skipped label="Your page, all of it skipped by the robot" />
			<p className="mt-5 flex gap-3 text-[14px] leading-5 text-graphite-2">
				<svg width="16" height="8" viewBox="0 0 16 8" aria-hidden="true" className="mt-1.5 shrink-0">
					<rect x="0" y="0" width="16" height="2" fill="var(--color-dropout)" />
					<rect x="0" y="5" width="10" height="2" fill="var(--color-dropout)" />
				</svg>
				Everything on this page was skipped. No marks, because no lines were read.
			</p>
		</div>
	);

	const options = (
		<div>
			<h2 className="mb-3 type-label">What the robot read</h2>
			<p className="rounded-box border border-dropout-line bg-sheet-tint px-5 py-4 type-robot-quote text-graphite">Nothing. The page is one picture.</p>
			<div className="mt-6 border-t border-dropout-line">
				<Option letter="A" title="Type it into a plain CV">
					<p className="type-body text-graphite-2">
						Fill in each section here. We make one plain page and check it in front of you. Drafts stay in this browser.
					</p>
					<PrimaryButton icon={FileText} onClick={onScratch} className="mt-4" wide={!desktop}>
						Type it into a plain CV
					</PrimaryButton>
				</Option>
				<Option letter="B" title="Save it again as text, then check it">
					<p className="type-body text-graphite-2">If you still have the file you made it in, save a new PDF from there:</p>
					<dl className="mt-3 grid grid-cols-[76px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[15px] leading-6">
						<dt className="font-semibold text-graphite">Word</dt>
						<dd className="text-graphite-2">File, then Save as, then choose PDF.</dd>
						<dt className="font-semibold text-graphite">Canva</dt>
						<dd className="text-graphite-2">Download as PDF Standard, and leave “Flatten PDF” off.</dd>
					</dl>
					<div className="mt-2">
						<LinkButton onClick={onChoose}>Choose another file</LinkButton>
					</div>
				</Option>
			</div>
		</div>
	);

	return desktop ? (
		<main className="mx-auto max-w-[1248px] px-6 pt-9 pb-16">
			<div className="border-b border-dropout-line pb-10">{head}</div>
			<div className="mt-9 grid grid-cols-[480px_minmax(0,672px)] justify-between gap-12">
				{sheet}
				<div className="pt-[38px]">{options}</div>
			</div>
		</main>
	) : (
		<main className="px-6 pt-6 pb-12">
			{head}
			<div className="mt-8">{options}</div>
			<div className="mt-10">{sheet}</div>
		</main>
	);
}
