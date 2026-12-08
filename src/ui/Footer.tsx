export function Footer({ desktop }: { desktop: boolean }) {
	return (
		<footer className={desktop ? "" : "border-t border-dropout-line"}>
			<div
				className={`mx-auto flex max-w-[1248px] px-6 text-[14px] leading-5 text-graphite-2 ${
					desktop ? "items-center justify-between py-10" : "flex-col gap-3 py-8"
				}`}
			>
				<p>Free for everyone. No account, nothing uploaded.</p>
				<p>
					Made by{" "}
					<a className="underline decoration-1 underline-offset-3 hover:text-graphite" href="https://coniungolabs.com">
						Coniungo Labs
					</a>
				</p>
			</div>
		</footer>
	);
}
