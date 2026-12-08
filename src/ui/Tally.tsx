import type { Report } from "../core/types";

const DOTS = [
	{ key: "serious", label: "serious", dot: "bg-serious" },
	{ key: "worth", label: "worth fixing", dot: "bg-fix" },
	{ key: "small", label: "small", dot: "bg-minor" },
] as const;

export function Tally({ report }: { report: Report }) {
	const items = DOTS.map((d) => ({ ...d, n: report.findings.filter((f) => f.level === d.key).length })).filter((d) => d.n);
	return (
		<ul className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] leading-5 font-semibold text-graphite">
			{items.map((d) => (
				<li key={d.key} className="flex items-center gap-2">
					<span aria-hidden="true" className={`size-2.5 rounded-full ${d.dot}`} />
					{d.n} {d.label}
				</li>
			))}
			<li className="flex items-center gap-2">
				<span aria-hidden="true" className="size-2.5 rounded-full bg-blue" />
				{report.passed.length} passed
			</li>
		</ul>
	);
}
