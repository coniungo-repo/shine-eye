import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";

/**
 * The real page, drawn by pdf.js. With `skipped`, every dark pixel turns pale green,
 * to show a page the robot couldn't read any of. Give it a `key` per page so each page starts blank.
 */
export function OriginalPage({ pdf, page, label, skipped }: { pdf: PDFDocumentProxy; page: number; label: string; skipped?: boolean }) {
	const ref = useRef<HTMLCanvasElement>(null);
	const [ready, setReady] = useState(false);

	useEffect(() => {
		let cancelled = false;
		let task: { cancel: () => void; promise: Promise<void> } | null = null;
		(async () => {
			const p = await pdf.getPage(page);
			const canvas = ref.current;
			if (!canvas || cancelled) return;
			const base = p.getViewport({ scale: 1 });
			const scale = (Math.min(canvas.parentElement?.clientWidth ?? 480, 720) / base.width) * (window.devicePixelRatio || 1);
			const viewport = p.getViewport({ scale });
			canvas.width = Math.floor(viewport.width);
			canvas.height = Math.floor(viewport.height);
			task = p.render({ canvas, viewport });
			try {
				await task.promise;
			} catch {
				return;
			}
			if (cancelled) return;
			if (skipped) tint(canvas);
			setReady(true);
		})();
		return () => {
			cancelled = true;
			task?.cancel();
		};
	}, [pdf, page, skipped]);

	return (
		<div className="relative bg-sheet shadow-sheet outline outline-dropout-line">
			<canvas ref={ref} role="img" aria-label={label} className={`block h-auto w-full transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`} />
			{!ready && <div className="absolute inset-0 bg-sheet-tint/50" aria-hidden="true" />}
			{skipped && ready && <div className="absolute inset-3 border-[1.5px] border-dashed border-dropout" aria-hidden="true" />}
		</div>
	);
}

/** Recolour the page in drop-out green: ink becomes pale green, paper stays white. */
function tint(canvas: HTMLCanvasElement) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
	const d = img.data;
	// From white (255,255,255) towards #A9D3BC as the pixel gets darker.
	for (let i = 0; i < d.length; i += 4) {
		const lum = (0.299 * (d[i] ?? 255) + 0.587 * (d[i + 1] ?? 255) + 0.114 * (d[i + 2] ?? 255)) / 255;
		const t = 1 - lum;
		d[i] = 255 - t * (255 - 169);
		d[i + 1] = 255 - t * (255 - 211);
		d[i + 2] = 255 - t * (255 - 188);
	}
	ctx.putImageData(img, 0, 0);
}
