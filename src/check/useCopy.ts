import { useCallback, useState } from "react";

/** Copy text, and say so for a couple of seconds. */
export function useCopy(): [boolean, (text: string) => void] {
	const [copied, setCopied] = useState(false);
	const copy = useCallback((text: string) => {
		navigator.clipboard
			.writeText(text)
			.then(() => {
				setCopied(true);
				window.setTimeout(() => setCopied(false), 2200);
			})
			.catch(() => setCopied(false));
	}, []);
	return [copied, copy];
}
