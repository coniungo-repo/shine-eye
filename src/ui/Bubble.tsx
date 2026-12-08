/** Answer-sheet bubbles: filled when done, a ring and dot for now, a pale ring for later. */
export function Bubble({ state }: { state: "done" | "current" | "todo" }) {
	if (state === "done") return <span aria-hidden="true" className="size-[18px] shrink-0 rounded-full bg-mark" />;
	if (state === "current")
		return (
			<span
				aria-hidden="true"
				className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 border-mark"
			>
				<span className="size-[7px] rounded-full bg-mark" />
			</span>
		);
	return <span aria-hidden="true" className="size-[18px] shrink-0 rounded-full border-[1.5px] border-dropout" />;
}
