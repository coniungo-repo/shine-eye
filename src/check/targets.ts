import type { Target } from "../core/types";

export const TARGETS: { value: Target; label: string; note: string }[] = [
	{ value: "abroad", label: "Applying abroad or remote", note: "Also checks photo and personal details" },
	{ value: "nigeria", label: "Applying in Nigeria", note: "Keeps local CV norms" },
];
