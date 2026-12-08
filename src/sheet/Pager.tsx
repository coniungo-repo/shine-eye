import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
	if (pages < 2) return null;
	return (
		<nav aria-label="Pages" className="flex items-center gap-4">
			<button
				type="button"
				onClick={() => onPage(page - 1)}
				disabled={page <= 1}
				aria-label="Previous page"
				className="flex size-11 items-center justify-center rounded-box border border-dropout-line text-graphite hover:border-graphite disabled:text-graphite-3 disabled:hover:border-dropout-line"
			>
				<ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
			</button>
			<span className="flex gap-1.5" aria-hidden="true">
				{Array.from({ length: pages }, (_, i) => (
					<span key={i} className={`h-1 w-7 ${i + 1 === page ? "bg-mark" : "bg-dropout-line"}`} />
				))}
			</span>
			<span className="sr-only">
				Page {page} of {pages}
			</span>
			{page < pages && (
				<button
					type="button"
					onClick={() => onPage(page + 1)}
					className="flex h-11 items-center gap-2 rounded-box border-[1.5px] border-mark px-4 text-[15px] font-semibold text-graphite hover:bg-sheet-tint"
				>
					Page {page + 1}
					<ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
				</button>
			)}
		</nav>
	);
}
