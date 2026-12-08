/** The mark: a Z of read lines, with the last line in black. */
export function Logo() {
	return (
		<span className="inline-flex items-center gap-2.5">
			<svg width="28" height="28" viewBox="0 0 40 40" aria-hidden="true">
				<path
					d="M6 10 H34 L6 20 H34 L6 30"
					fill="none"
					stroke="var(--color-graphite)"
					strokeWidth="3.6"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<path d="M6 30 H34" fill="none" stroke="var(--color-mark)" strokeWidth="3.6" strokeLinecap="round" />
			</svg>
			<span className="type-wordmark text-graphite">shine eye</span>
		</span>
	);
}
