import type { Parsed } from "../core/types";
import { filedSections } from "./filed-sections";
import { FiledChip } from "../ui/Chip";

export function FiledChips({ parsed }: { parsed: Parsed }) {
	return (
		<ul className="flex flex-wrap gap-2.5">
			{filedSections(parsed)
				.filter((s) => s.n > 0)
				.map((s) => (
					<li key={s.name}>
						<FiledChip name={s.name} count={s.count} />
					</li>
				))}
		</ul>
	);
}

export function Filed({ parsed }: { parsed: Parsed }) {
	const sections = filedSections(parsed);
	return (
		<div>
			<h3 className="type-title text-graphite">Filed under each heading</h3>
			<p className="mt-1 text-[14px] leading-5 text-graphite-2">This is what a recruiter's search sees. Anything missing here can't be found.</p>
			<div className="mt-5">
				<FiledChips parsed={parsed} />
			</div>
			<dl className="mt-6 border-t border-dropout-line">
				{sections.map((s) => (
					<div key={s.name} className="grid grid-cols-[140px_minmax(0,1fr)] gap-4 border-b border-dropout-line py-4">
						<dt className="text-[15px] leading-6 font-semibold text-graphite">{s.name}</dt>
						<dd>
							{s.items.length ? (
								<ul className="space-y-1">
									{(s.name === "Skills" ? [s.items.join(", ")] : s.items).map((it) => (
										<li key={it} className="type-robot break-words text-graphite">
											{it}
										</li>
									))}
								</ul>
							) : (
								<p className="text-[15px] leading-6 text-graphite-2">Nothing filed here</p>
							)}
						</dd>
					</div>
				))}
			</dl>
		</div>
	);
}
