import type { FileProblem } from "../core/analyze";

/** What to say when a file can't be checked, shown in place of the drop zone. */
export const PROBLEM: Record<Exclude<FileProblem, "locked">, { title: string; body: string }> = {
	doc: {
		title: "We can't read old Word files (.doc)",
		body: "Shine Eye reads PDF and newer Word files (.docx). Open it in Word or Google Docs, save it as .docx or PDF, then choose that file here.",
	},
	type: {
		title: "This isn't a PDF or Word file",
		body: "Shine Eye reads PDF and Word files (.docx). If it's a photo of your CV, robots can't read that either, so type it into a plain CV instead.",
	},
	"too-big": {
		title: "This file is bigger than 10 MB",
		body: "That's usually a large photo inside. Save it again without the photo, then choose the new copy.",
	},
	empty: {
		title: "This file is empty",
		body: "There's nothing in it. Export it again from the app you made it in, then choose the new copy.",
	},
	unreadable: {
		title: "We couldn't open this file",
		body: "It may be damaged or only partly downloaded. Save it again from the app you made it in, then choose the new copy.",
	},
};
