import type { Level } from "../core/types";
import { LEVEL_NAME } from "../lib/format";

const LEVEL_STYLE: Record<Level, string> = {
	serious: "bg-serious-tint text-serious",
	worth: "bg-fix-tint text-fix",
	small: "bg-minor-tint text-minor",
};

export function LevelChip({ level }: { level: Level }) {
	return (
		<span className={`inline-flex h-[26px] items-center rounded-box px-2.5 type-chip whitespace-nowrap ${LEVEL_STYLE[level]}`}>
			{LEVEL_NAME[level]}
		</span>
	);
}

export function TagChip({ children, tone = "fix" }: { children: string; tone?: "fix" | "minor" }) {
	return (
		<span
			className={`inline-flex h-[26px] items-center rounded-box px-2.5 type-chip whitespace-nowrap ${
				tone === "fix" ? "bg-fix-tint text-fix" : "bg-minor-tint text-minor"
			}`}
		>
			{children}
		</span>
	);
}

/** A section the robot filed, with how much went into it. */
export function FiledChip({ name, count }: { name: string; count: string }) {
	return (
		<span className="inline-flex h-9 items-center gap-2 rounded-box bg-pass-tint px-3 text-[14px] leading-5 font-semibold text-graphite">
			{name}
			<span className="text-[13px] font-normal text-blue">{count}</span>
		</span>
	);
}
