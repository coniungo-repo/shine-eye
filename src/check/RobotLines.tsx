import { JUNK } from "../core/checks";
import type { Line, Level } from "../core/types";
import type { lineMarks } from "./marks";
import { Marked } from "../ui/Marked";
import { Pin } from "../ui/Pin";

const JUNK_ALL = new RegExp(JUNK.source, "g");

const TINT: Record<Level, string> = { serious: "bg-serious-tint", worth: "bg-fix-tint", small: "bg-minor-tint" };

/** The robot's lines, numbered like the marks on the sheet. */
export function RobotLines({
	lines,
	from,
	marks,
	tint,
	pins = true,
	boxed = true,
}: {
	lines: Line[];
	/** The robot's number for the first line given. */
	from: number;
	marks: ReturnType<typeof lineMarks>;
	/** Colour marked lines by how serious they are, instead of grey. */
	tint?: boolean;
	pins?: boolean;
	boxed?: boolean;
}) {
	return (
		<ol className={boxed ? "rounded-box border border-dropout-line bg-sheet py-3" : ""}>
			{lines.map((l, i) => {
				const n = from + i;
				const m = marks.get(n);
				const text = l.text.replace(JUNK_ALL, "�");
				return (
					<li
						key={n}
						className={`grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-x-4 px-4 py-[3px] ${
							m ? (tint ? TINT[m.level] : "bg-minor-tint") : ""
						}`}
					>
						<span className="text-right type-robot-ref leading-5 text-dropout-ink">{n}</span>
						<span className="type-robot break-words text-graphite">
							<Marked text={text} mark={m?.mark} />
						</span>
						<span className="flex gap-1">{pins && m?.pins.map((p) => <Pin key={p} n={p} small />)}</span>
					</li>
				);
			})}
		</ol>
	);
}
