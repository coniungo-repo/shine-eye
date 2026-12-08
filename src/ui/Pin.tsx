/** A numbered pin, the same on the sheet and beside each finding. */
export function Pin({ n, active = false, small = false }: { n: number; active?: boolean; small?: boolean }) {
	return (
		<span
			aria-hidden="true"
			className={`inline-flex shrink-0 items-center justify-center rounded-full text-[13px] leading-none font-bold text-sheet tabular-nums shadow-[0_0_0_2px_var(--color-sheet)] ${
				active ? "bg-blue" : "bg-mark"
			} ${small ? "size-[22px]" : "size-6"}`}
		>
			{n}
		</span>
	);
}
