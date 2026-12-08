# Resume X-ray

See your resume the way a hiring robot does. Free, no sign-up, and the file never leaves your browser.

Upload a PDF or Word (.docx) resume and get:

- **The X-ray**: each page with the order a simple parser reads it drawn on top. Two-column layouts show up as a line zigzagging across the gap.
- **What the robot reads**: the plain text a parser pulls out, in its order, with junk characters (icon fonts, Wingdings bullets) highlighted.
- **What it filed**: the name, contact details, sections, jobs, education and skills it could find.
- **What to fix**: columns, text boxes, tables, header/footer content, hidden links, non-standard headings, missing dates, images, tiny text.
- **Applying abroad or in Nigeria**: abroad mode also flags date of birth, state of origin, marital status, religion, photos, references and length.

There's no "ATS score". Every system parses differently, so this shows what a simple parser gets instead of inventing a number.

## Stack

Vite + React + TypeScript + Tailwind v4. Everything runs client-side, so hosting is free static files (Cloudflare Pages, for example).

- `pdfjs-dist` reads PDF text with positions, fonts, images and link annotations
- `mammoth` + `jszip` read .docx body text, headers/footers, tables, text boxes and column settings
- `src/core/layout.ts` groups text into rows, finds column gutters and builds both reading orders
- `src/core/parse.ts` pulls out sections, contact details, jobs, education and skills
- `src/core/checks.ts` turns all of that into issues

## Develop

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```

`samples/` holds the HTML sources for the example PDFs in `public/samples/` (printed with headless Chrome).
