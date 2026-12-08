import { forwardRef } from "react";
import type { SectionKey } from "./draft";
import type { Plain } from "./plain";

/**
 * The live preview, set like the PDF we make: Helvetica, one column, standard headings.
 * The section being edited is tinted so you can see where it lands.
 */
export const Preview = forwardRef<HTMLDivElement, { plain: Plain; current?: SectionKey | null; contactCurrent?: boolean }>(
	function Preview({ plain, current, contactCurrent }, ref) {
		const hl = "outline-[1.5px] outline-dropout bg-sheet-tint outline -mx-2 px-2";
		return (
			<div
				ref={ref}
				className="bg-sheet px-[30px] pt-[34px] pb-10 text-[#111] shadow-sheet outline outline-dropout-line"
				style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
			>
				<div className={contactCurrent ? `${hl} py-1` : ""}>
					<p className="text-[21px] leading-7 font-bold">{plain.name}</p>
					{plain.contact.length > 0 && <p className="mt-1 text-[13px] leading-[18px] break-words text-[#222]">{plain.contact.join(" · ")}</p>}
				</div>
				{plain.sections.map((s) => (
					<section key={s.key} className={`mt-5 ${current === s.key ? `${hl} py-2` : ""}`}>
						<h3 className="border-b border-[#111] pb-1 text-[13px] leading-4 font-bold tracking-[0.06em] uppercase">{s.title}</h3>
						<div className="mt-2 space-y-2.5">
							{s.blocks.map((b, i) => {
								if (b.kind === "text") return <p key={i} className="text-[13px] leading-[19px]">{b.text}</p>;
								if (b.kind === "lines")
									return (
										<div key={i} className="space-y-0.5">
											{b.items.map((it) => (
												<p key={it} className="text-[13px] leading-[19px]">
													{it}
												</p>
											))}
										</div>
									);
								return (
									<div key={i}>
										<p className="flex items-baseline justify-between gap-4 text-[13px] leading-[19px]">
											<span className="font-bold">{b.title}</span>
											<span className="shrink-0 whitespace-nowrap">{b.dates}</span>
										</p>
										{b.points.map((pt) => (
											<p key={pt} className="mt-1 pl-3 -indent-3 text-[13px] leading-[19px]">
												– {pt}
											</p>
										))}
									</div>
								);
							})}
						</div>
					</section>
				))}
				{!plain.sections.length && <p className="mt-6 text-[13px] text-graphite-3">Your sections show here as you fill them in.</p>}
			</div>
		);
	},
);
