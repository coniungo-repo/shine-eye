import { FileUp } from "lucide-react";
import { LinkButton, PrimaryButton } from "../ui/Button";
import { FileStrip } from "./FileStrip";

const OTHERS = [
	{ title: "Bigger than 10 MB", body: "Usually a large photo inside. Save it again without the photo." },
	{ title: "Old Word files (.doc)", body: "Save it as .docx or PDF from Word or Google Docs." },
	{ title: "Photos of a CV (JPG, PNG)", body: "Robots can't read pictures. Type it into a plain CV here instead." },
];

export function Locked({ fileName, desktop, onChoose, onScratch }: { fileName: string; desktop: boolean; onChoose: () => void; onScratch: () => void }) {
	const main = (
		<div>
			<FileStrip fileName={fileName} cells={[{ label: "Opened", value: <span className="font-semibold text-blocker">No, it's locked</span> }]} desktop={desktop} />
			<h1 className={`mt-7 text-graphite ${desktop ? "type-headline" : "type-headline-phone"}`}>This PDF is locked with a password.</h1>
			<p className={`mt-4 ${desktop ? "type-lead" : "type-body text-[17px] leading-[27px] text-graphite-2"}`}>
				We can't open it, and some hiring robots can't either. Send an unlocked copy when you apply.
			</p>
			<section className="mt-8 rounded-box border border-dropout-line px-6 py-6" aria-labelledby="unlock">
				<h2 id="unlock" className="type-label">
					To unlock it
				</h2>
				<ol className="mt-4 space-y-3">
					{["Open the PDF and type the password.", "Choose Print, then Save as PDF. The new copy has no password.", "Choose the new copy here."].map((s, i) => (
						<li key={s} className="flex gap-5 type-body text-graphite">
							<span className="w-3 shrink-0 font-medium text-dropout-ink">{i + 1}</span>
							{s}
						</li>
					))}
				</ol>
				<div className={`mt-6 flex gap-x-6 gap-y-2 ${desktop ? "items-center" : "flex-col items-center"}`}>
					<PrimaryButton icon={FileUp} onClick={onChoose} wide={!desktop}>
						Choose another file
					</PrimaryButton>
					<LinkButton onClick={onScratch}>Type it into a plain CV instead</LinkButton>
				</div>
			</section>
		</div>
	);
	const others = (
		<aside aria-labelledby="others">
			<h2 id="others" className="border-b border-dropout-line pb-4 type-label">
				Other files we can't open
			</h2>
			<ul>
				{OTHERS.map((o) => (
					<li key={o.title} className="border-b border-dropout-line py-4">
						<p className="text-[16px] leading-6 font-semibold text-graphite">{o.title}</p>
						<p className="mt-1 text-[15px] leading-6 text-graphite-2">{o.body}</p>
					</li>
				))}
			</ul>
		</aside>
	);
	return desktop ? (
		<main className="mx-auto grid max-w-[1248px] grid-cols-[minmax(0,640px)_480px] justify-between gap-20 px-6 pt-14 pb-16">
			{main}
			<div className="pt-9">{others}</div>
		</main>
	) : (
		<main className="space-y-10 px-6 pt-6 pb-12">
			{main}
			{others}
		</main>
	);
}
