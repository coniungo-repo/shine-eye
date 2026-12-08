import { useId } from "react";
import { Pin } from "../ui/Pin";
import { SHEET_W, type SheetPage } from "./model";

interface Props {
	page: SheetPage;
	/** How many of the robot's lines have been read. Rows after this are still to come. */
	read?: number;
	/** The pin to draw in blue, because its finding is open. */
	active?: number | null | undefined;
	onPin?: ((n: number) => void) | undefined;
	pinLabel?: ((n: number) => string) | undefined;
	small?: boolean;
	label: string;
}

/**
 * The page as a machine-marked answer sheet: a timing mark for every line the robot read,
 * the lines themselves as bars, and pins where something went wrong.
 */
export function AnswerSheet({ page, read = Number.POSITIVE_INFINITY, active, onPin, pinLabel, small, label }: Props) {
	const hatch = useId();
	const H = page.height;
	const last = page.rows[page.rows.length - 1]?.line ?? 0;
	const done = read >= last;
	const current = page.rows.find((r) => r.line === read + 1);
	const firstLine = page.rows[0]?.line ?? 1;
	const numbered = page.rows.filter((r) => r.line === firstLine || r.line % 5 === 0);

	return (
		<div className="relative bg-sheet shadow-sheet outline outline-dropout-line" role="img" aria-label={label}>
			<svg viewBox={`0 0 ${SHEET_W} ${H}`} className="block h-auto w-full" aria-hidden="true">
				<defs>
					<pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
						<line x1="0" y1="0" x2="0" y2="7" stroke="var(--color-dropout)" strokeWidth="1.25" />
					</pattern>
				</defs>

				{current && <rect x="0" y={current.y - 9} width={SHEET_W} height="18" fill="var(--color-minor-tint)" />}
				<line x1="50" y1="16" x2="50" y2={H - 16} stroke="var(--color-dropout-line)" strokeWidth="1" />

				{page.frame && (
					<rect
						x={page.frame.x0}
						y={page.frame.y0}
						width={page.frame.x1 - page.frame.x0}
						height={page.frame.y1 - page.frame.y0}
						fill="none"
						stroke="var(--color-graphite-3)"
						strokeWidth="1"
					/>
				)}

				{page.images.map((b) =>
					b.round ? (
						<g key={`${b.x0}-${b.y0}`}>
							<ellipse
								cx={(b.x0 + b.x1) / 2}
								cy={(b.y0 + b.y1) / 2}
								rx={(b.x1 - b.x0) / 2}
								ry={(b.y1 - b.y0) / 2}
								fill={`url(#${hatch})`}
								stroke="var(--color-dropout)"
								strokeWidth="1.25"
								strokeDasharray="3 3"
							/>
						</g>
					) : (
						<rect
							key={`${b.x0}-${b.y0}`}
							x={b.x0}
							y={b.y0}
							width={b.x1 - b.x0}
							height={b.y1 - b.y0}
							fill={`url(#${hatch})`}
							stroke="var(--color-dropout)"
							strokeWidth="1.25"
							strokeDasharray="3 3"
						/>
					),
				)}

				{page.rows.map((r) => {
					const state = r.line <= read ? "read" : r.line === read + 1 ? "current" : "later";
					const ink = state === "later" ? "var(--color-dropout-line)" : "var(--color-graphite)";
					const mh = Math.min(6, Math.max(3, r.h));
					return (
						<g key={r.line}>
							{state === "later" ? (
								<rect x="32.5" y={r.y - mh / 2 + 0.5} width="11" height={mh - 1} fill="none" stroke="var(--color-dropout)" strokeWidth="1" />
							) : (
								<rect x="32" y={r.y - mh / 2} width="12" height={mh} fill="var(--color-mark)" />
							)}
							{state === "current" && <path d={`M14 ${r.y - 5} L22 ${r.y} L14 ${r.y + 5} Z`} fill="var(--color-mark)" />}
							{r.bridge && state === "read" && (
								<g>
									<line x1={r.bridge.x0} y1={r.y} x2={r.bridge.x1} y2={r.y} stroke="var(--color-graphite-2)" strokeWidth="1" />
									<circle cx={r.bridge.dot} cy={r.y} r="2.5" fill="var(--color-serious)" />
								</g>
							)}
							{r.segs.map((s) => (
								<g key={s.x0}>
									{s.junk && state !== "later" && (
										<rect x={s.x0 - 12} y={r.y - 3.5} width="7" height="7" fill="none" stroke="var(--color-serious)" strokeWidth="1.5" />
									)}
									<rect x={s.x0} y={r.y - r.h / 2} width={s.x1 - s.x0} height={r.h} fill={ink} />
								</g>
							))}
						</g>
					);
				})}
			</svg>

			{numbered.map((r) => (
				<span
					key={r.line}
					aria-hidden="true"
					className="pointer-events-none absolute left-0 -translate-y-1/2 pr-[2px] text-right type-robot-ref text-dropout-ink"
					style={{ top: `${(r.y / H) * 100}%`, width: `${(28 / SHEET_W) * 100}%` }}
				>
					{r.line}
				</span>
			))}

			{done &&
				page.pins.map((p) => {
					const style = { left: `${(p.x / SHEET_W) * 100}%`, top: `${(p.y / H) * 100}%` };
					const pin = <Pin n={p.n} active={active === p.n} small={small ?? false} />;
					return onPin ? (
						<button
							key={p.n}
							type="button"
							onClick={() => onPin(p.n)}
							aria-label={pinLabel?.(p.n) ?? `Finding ${p.n}`}
							className="absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
							style={style}
						>
							{pin}
						</button>
					) : (
						<span key={p.n} className="absolute -translate-x-1/2 -translate-y-1/2" style={style}>
							{pin}
						</span>
					);
				})}
		</div>
	);
}
