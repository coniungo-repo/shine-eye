import { Lock } from "lucide-react";
import type { Tab } from "../lib/hooks";
import { Logo } from "./Logo";

const TABS: { tab: Tab; label: string; href: string }[] = [
	{ tab: "check", label: "Check a CV", href: "#/" },
	{ tab: "rebuild", label: "Rebuild a CV", href: "#/rebuild" },
];

function Tabs({ current, onHome }: { current: Tab; onHome: (tab: Tab) => void }) {
	return (
		<nav aria-label="Main" className="flex h-full gap-7 lg:gap-8">
			{TABS.map((t) => {
				const on = t.tab === current;
				return (
					<a
						key={t.tab}
						href={t.href}
						aria-current={on ? "page" : undefined}
						onClick={() => onHome(t.tab)}
						className={`relative flex h-full items-center text-[16px] leading-5 lg:text-[16px] ${
							on ? "font-semibold text-graphite" : "font-normal text-graphite-2 hover:text-graphite"
						}`}
					>
						{t.label}
						{on && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-mark" />}
					</a>
				);
			})}
		</nav>
	);
}

export function TopBar({ tab, desktop, onTab }: { tab: Tab; desktop: boolean; onTab: (tab: Tab) => void }) {
	if (desktop) {
		return (
			<header className="border-b border-dropout-line bg-sheet-tint">
				<div className="mx-auto flex h-16 max-w-[1248px] items-center gap-12 px-6">
					<a href="#/" aria-label="Shine Eye, check a CV" onClick={() => onTab("check")} className="-ml-1 px-1">
						<Logo />
					</a>
					<Tabs current={tab} onHome={onTab} />
					<p className="ml-auto flex items-center gap-2 text-[14px] leading-5 text-dropout-ink">
						<Lock size={16} strokeWidth={1.75} aria-hidden="true" />
						Read on this device. Nothing is uploaded.
					</p>
				</div>
			</header>
		);
	}
	return (
		<header className="border-b border-dropout-line bg-sheet-tint">
			<div className="flex h-16 items-center justify-between px-6">
				<a href="#/" aria-label="Shine Eye, check a CV" onClick={() => onTab("check")}>
					<Logo />
				</a>
				<p className="flex items-center gap-1.5 text-[14px] leading-5 text-dropout-ink">
					<Lock size={15} strokeWidth={1.75} aria-hidden="true" />
					Not uploaded
				</p>
			</div>
			<div className="h-12 px-6">
				<Tabs current={tab} onHome={onTab} />
			</div>
		</header>
	);
}
