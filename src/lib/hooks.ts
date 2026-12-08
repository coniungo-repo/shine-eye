import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

const DESKTOP = "(min-width: 1024px)";

function subscribeMedia(query: string) {
	return (notify: () => void) => {
		const m = window.matchMedia(query);
		m.addEventListener("change", notify);
		return () => m.removeEventListener("change", notify);
	};
}

const subscribeDesktop = subscribeMedia(DESKTOP);
const subscribeMotion = subscribeMedia("(prefers-reduced-motion: reduce)");

/** Desktop and phone get different layouts, not just narrower ones. */
export function useIsDesktop(): boolean {
	return useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP).matches);
}

export function useReducedMotion(): boolean {
	return useSyncExternalStore(subscribeMotion, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

export type Tab = "check" | "rebuild";

function subscribeHash(notify: () => void) {
	window.addEventListener("hashchange", notify);
	return () => window.removeEventListener("hashchange", notify);
}

export function useTab(): [Tab, (tab: Tab) => void] {
	const hash = useSyncExternalStore(subscribeHash, () => window.location.hash);
	const tab: Tab = hash.startsWith("#/rebuild") ? "rebuild" : "check";
	const set = useCallback((next: Tab) => {
		window.location.hash = next === "rebuild" ? "#/rebuild" : "#/";
	}, []);
	return [tab, set];
}

/**
 * The reading fill: counts lines read, one at a time, then stops at `total`.
 * Changing `run` starts it again; a negative `run` shows it all read. With reduced motion it jumps to the end.
 */
export function useReading(total: number, run: number, perLine: number): number {
	const reduced = useReducedMotion();
	const [state, setState] = useState({ run: Number.NaN, read: 0 });
	const still = reduced || run < 0;
	useEffect(() => {
		if (still) return;
		const start = performance.now();
		let frame = 0;
		const tick = (now: number) => {
			const read = Math.min(total, Math.floor((now - start) / perLine));
			setState({ run, read });
			if (read < total) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [total, run, perLine, still]);
	if (still) return total;
	return state.run === run ? state.read : 0;
}

/** Milliseconds per line, so a short CV and a long one both take a few seconds. */
export function pace(lines: number): number {
	return Math.min(90, Math.max(28, 2600 / Math.max(lines, 1)));
}
