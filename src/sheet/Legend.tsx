/** The key under a sheet. Only shows marks that are on the page. */
export function Legend({ bridges, skipped, long }: { bridges: boolean; skipped: boolean; long?: boolean }) {
	return (
		<ul className={`flex text-[14px] leading-5 text-graphite-2 ${long ? "flex-col gap-2.5" : "flex-wrap gap-x-5 gap-y-2"}`}>
			<li className="flex items-center gap-2.5">
				<svg width="16" height="8" viewBox="0 0 16 8" aria-hidden="true" className="shrink-0">
					<rect x="2" y="1" width="12" height="6" fill="var(--color-mark)" />
				</svg>
				{long ? "The marks show the order the robot read your lines in." : "Read, in this order"}
			</li>
			{bridges && (
				<li className="flex items-center gap-2.5">
					<svg width="20" height="8" viewBox="0 0 20 8" aria-hidden="true" className="shrink-0">
						<line x1="0" y1="4" x2="20" y2="4" stroke="var(--color-graphite-2)" strokeWidth="1" />
						<circle cx="10" cy="4" r="2.5" fill="var(--color-serious)" />
					</svg>
					{long ? "Orange dots are where it read straight across two columns." : "Read straight across the gap"}
				</li>
			)}
			{skipped && (
				<li className="flex items-center gap-2.5">
					<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
						<circle cx="8" cy="8" r="6.5" fill="none" stroke="var(--color-dropout)" strokeWidth="1" strokeDasharray="2 2" />
						<line x1="4.5" y1="11.5" x2="11.5" y2="4.5" stroke="var(--color-dropout)" strokeWidth="1" />
						<line x1="7" y1="13" x2="13" y2="7" stroke="var(--color-dropout)" strokeWidth="1" />
						<line x1="3" y1="9" x2="9" y2="3" stroke="var(--color-dropout)" strokeWidth="1" />
					</svg>
					{long ? "Green is what it skipped, like a photo." : "Skipped"}
				</li>
			)}
		</ul>
	);
}
