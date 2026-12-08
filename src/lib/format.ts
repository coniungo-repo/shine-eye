import type { Level } from "../core/types";

export const LEVEL_NAME: Record<Level, string> = { serious: "Serious", worth: "Worth fixing", small: "Small" };

export function plural(n: number, one: string, many = `${one}s`): string {
	return `${n} ${n === 1 ? one : many}`;
}

/** Turn [5,6,7,8,12] into "5–8, 12". Runs of three or more become a range. */
export function compactLines(lines: number[]): string {
	const sorted = [...new Set(lines)].sort((a, b) => a - b);
	const parts: string[] = [];
	let i = 0;
	while (i < sorted.length) {
		let j = i;
		while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
		if (j - i >= 2) parts.push(`${sorted[i]}–${sorted[j]}`);
		else for (let k = i; k <= j; k++) parts.push(String(sorted[k]));
		i = j + 1;
	}
	// Too many to list: give the span they cover.
	if (parts.length > 3) return `${sorted[0]}–${sorted[sorted.length - 1]}`;
	return parts.join(", ");
}

/** "line 8", "lines 6, 7", "lines 5–18", or where it is when there are no lines. */
export function lineRef(lines: number[], where?: string): string {
	if (!lines.length) return where ?? "";
	const compact = compactLines(lines);
	return lines.length === 1 ? `line ${compact}` : `lines ${compact}`;
}

/** Bytes as people say them: "240 KB", "1.2 MB". */
export function fileSize(bytes: number): string {
	if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "a, b and c" */
export function listWords(words: string[]): string {
	if (words.length <= 1) return words.join("");
	return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

export function capitalise(s: string): string {
	return s.charAt(0).toUpperCase() + s.slice(1);
}
