/** Robot text with the part that went wrong underlined, and junk characters drawn as small boxes. */
export function Marked({ text, mark }: { text: string; mark?: string | undefined }) {
	const at = mark && mark !== "�" ? text.indexOf(mark) : -1;
	const parts = at >= 0 && mark ? [text.slice(0, at), mark, text.slice(at + mark.length)] : [text, "", ""];
	return (
		<>
			<Junk text={parts[0] ?? ""} />
			{parts[1] && (
				<span className="underline decoration-serious decoration-1 underline-offset-4">
					<Junk text={parts[1]} />
				</span>
			)}
			<Junk text={parts[2] ?? ""} />
		</>
	);
}

function Junk({ text }: { text: string }) {
	const bits = text.split("�");
	return (
		<>
			{bits.map((b, i) => (
				<span key={i}>
					{b}
					{i < bits.length - 1 && (
						<span
							role="img"
							aria-label="junk character"
							className="mx-px inline-block size-[0.62em] translate-y-[0.05em] border-[1.5px] border-serious align-baseline"
						/>
					)}
				</span>
			))}
		</>
	);
}
