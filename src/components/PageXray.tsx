import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import type { PageLayout } from "../core/types";

const COL_COLOR = ["var(--color-glow)", "var(--color-glow-2)"];

/** Points the parser's "eye" visits: across each chunk of text, row by row. */
function robotPath(layout: PageLayout): string {
	const pts: string[] = [];
	for (const row of layout.rows) {
		const y = (row.top + row.bottom) / 2;
		for (const s of row.segments) pts.push(`${s.x0.toFixed(1)},${y.toFixed(1)}`, `${s.x1.toFixed(1)},${y.toFixed(1)}`);
	}
	return pts.join(" ");
}

export function PageXray({ pdf, layout, pageNumber }: { pdf: PDFDocumentProxy; layout: PageLayout; pageNumber: number }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [rendered, setRendered] = useState(false);
	const [showPath, setShowPath] = useState(true);
	const [pathKey, setPathKey] = useState(0);

	useEffect(() => {
		let cancelled = false;
		let task: ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["render"]> | null = null;
		setRendered(false);
		(async () => {
			const page = await pdf.getPage(pageNumber);
			const canvas = canvasRef.current;
			if (!canvas || cancelled) return;
			const scale = Math.min(2, window.devicePixelRatio || 1) * 1.25;
			const viewport = page.getViewport({ scale });
			canvas.width = Math.floor(viewport.width);
			canvas.height = Math.floor(viewport.height);
			task = page.render({ canvas, viewport });
			await task.promise.catch(() => {});
			if (!cancelled) setRendered(true);
		})();
		return () => {
			cancelled = true;
			task?.cancel();
		};
	}, [pdf, pageNumber]);

	const crossing = layout.gutter
		? layout.rows.filter((r) => r.segments.some((s) => s.col === 0) && r.segments.some((s) => s.col === 1))
		: [];

	return (
		<figure className="flex flex-col gap-3">
			<div className="relative overflow-hidden rounded-lg border border-line bg-white shadow-2xl shadow-black/40">
				<canvas ref={canvasRef} className="block h-auto w-full" aria-label={`Page ${pageNumber} of your resume`} />
				{!rendered && <div className="scanline" />}
				<svg
					viewBox={`0 0 ${layout.width} ${layout.height}`}
					className="absolute inset-0 h-full w-full"
					role="img"
					aria-label="The order a simple parser reads this page in"
				>
					<rect width={layout.width} height={layout.height} fill="#0a0f14" opacity={showPath ? 0.55 : 0} />
					{layout.gutter && showPath && (
						<rect
							x={layout.gutter.x0}
							y={0}
							width={layout.gutter.x1 - layout.gutter.x0}
							height={layout.height}
							fill="url(#hatch)"
						/>
					)}
					<defs>
						<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
							<line x1="0" y1="0" x2="0" y2="6" stroke="#f87171" strokeWidth="1.2" opacity="0.5" />
						</pattern>
					</defs>
					{showPath &&
						layout.rows.flatMap((row, i) =>
							row.segments.map((s, j) => (
								<rect
									key={`${i}-${j}`}
									x={s.x0 - 1}
									y={row.top - 1}
									width={s.x1 - s.x0 + 2}
									height={row.bottom - row.top + 2}
									rx={1.5}
									fill="none"
									stroke={s.col >= 0 ? COL_COLOR[s.col] : "#e6edf3"}
									strokeOpacity={0.75}
									strokeWidth={0.6}
								/>
							)),
						)}
					{showPath && (
						<polyline
							key={pathKey}
							points={robotPath(layout)}
							pathLength={1}
							className="robot-path"
							fill="none"
							stroke="#5eead4"
							strokeWidth={1.1}
							strokeLinejoin="round"
							style={{ filter: "drop-shadow(0 0 2px #5eead4)" }}
						/>
					)}
				</svg>
			</div>
			<figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-3">
				<span>
					Page {pageNumber}
					{layout.gutter ? (
						<>
							{" · "}
							<span className="text-high">2 columns, the reading line crosses the gap {crossing.length} times</span>
						</>
					) : (
						" · one column"
					)}
				</span>
				<span className="flex gap-3">
					{showPath && (
						<button type="button" className="hover:text-ink" onClick={() => setPathKey((k) => k + 1)}>
							Replay
						</button>
					)}
					<button type="button" className="hover:text-ink" onClick={() => setShowPath((v) => !v)}>
						{showPath ? "Show original" : "Show X-ray"}
					</button>
				</span>
			</figcaption>
		</figure>
	);
}
