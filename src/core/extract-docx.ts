import JSZip from "jszip";
import mammoth from "mammoth";
import type { Extracted, Line } from "./types";

function xmlText(xml: string): string {
	const parts = xml.match(/<w:t(?:\s[^>]*)?>[^<]*<\/w:t>/g) ?? [];
	return parts
		.map((p) => p.replace(/<[^>]+>/g, ""))
		.join(" ")
		.replace(/\s+/g, " ")
		.trim();
}

export async function extractDocx(data: ArrayBuffer, fileName: string): Promise<Extracted> {
	const zip = await JSZip.loadAsync(data);
	const docXml = (await zip.file("word/document.xml")?.async("string")) ?? "";

	const headerText: string[] = [];
	const footerText: string[] = [];
	for (const path of Object.keys(zip.files)) {
		const m = path.match(/^word\/(header|footer)\d*\.xml$/);
		if (!m) continue;
		const t = xmlText((await zip.file(path)?.async("string")) ?? "");
		if (t) (m[1] === "header" ? headerText : footerText).push(t);
	}

	const cols = [...docXml.matchAll(/<w:cols\b[^>]*w:num="(\d+)"/g)].map((m) => Number(m[1]));
	const signals = {
		headerText,
		footerText,
		tableCount: (docXml.match(/<w:tbl>/g) ?? []).length,
		textBoxCount: (docXml.match(/<w:txbxContent/g) ?? []).length,
		columnCount: Math.max(1, ...cols),
		imageCount: Object.keys(zip.files).filter((p) => /^word\/media\//.test(p)).length,
		hyperlinks: [] as string[],
	};

	const { value: html } = await mammoth.convertToHtml({ arrayBuffer: data });
	const dom = new DOMParser().parseFromString(html, "text/html");
	signals.hyperlinks = [...dom.body.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? "");
	const lines: Line[] = [];
	for (const el of dom.body.querySelectorAll("h1, h2, h3, h4, h5, h6, p, li")) {
		if (el.tagName === "P" && el.closest("li")) continue;
		const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
		if (!text) continue;
		const strong = [...el.querySelectorAll("strong")].map((s) => s.textContent ?? "").join("");
		const heading = /^H\d$/.test(el.tagName);
		lines.push({
			text,
			page: 1,
			fontSize: heading ? 14 : 11,
			bold: heading || strong.replace(/\s/g, "") === text.replace(/\s/g, ""),
			headingStyle: heading,
		});
	}

	// Word records the page count when it saves; fall back to roughly 45 lines a page.
	const appXml = (await zip.file("docProps/app.xml")?.async("string")) ?? "";
	const saved = Number(appXml.match(/<Pages>(\d+)<\/Pages>/)?.[1]);
	const pageCount = saved > 0 ? saved : Math.max(1, Math.ceil(lines.length / 45));
	return { kind: "docx", fileName, pageCount, lines, docx: signals };
}
