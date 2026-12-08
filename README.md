# Shine Eye

Shine Eye shows your CV the way a hiring robot reads it, then helps you rebuild it plain. It's free, there's no account, and your CV never leaves your browser.

Many CVs use two columns, text boxes, icons or a photo. A person reads those pages without trouble. A simple parser reads straight across the page, so it can join a sidebar line to a job title, drop a heading or file your email as junk. Shine Eye prints your CV back as a marked answer sheet, so you can see exactly what it read and in which order.

## What it does

1. **Check a CV.** Drop in a PDF or Word (.docx) file. Shine Eye reads it the way a simple parser does and shows:
   - the answer sheet: each page, numbered line by line, with pins where something went wrong;
   - what the robot read: the raw text, in its order, with junk characters marked;
   - what it filed: the name, contact details and sections it found, and what it lost;
   - what to fix: each problem in plain words, with the lines it came from;
   - against a job: paste a job posting, and see which skills, tools and qualifications it names that the robot can find in your CV, which it reads wrong, and which aren't there.
2. **Rebuild it plain.** Shine Eye fills an editor from what it read. You correct it, then download one plain layout as a PDF or Word file. Shine Eye checks its own output in front of you and shows the before and after. If you pasted a job posting, the editor lists what it names that your CV doesn't mention yet.

Pick **Applying abroad or remote** or **Applying in Nigeria**. Abroad also flags a date of birth, state of origin, marital status, religion, a photo, references and length.

There's no score. Every hiring system reads differently, so Shine Eye shows what one simple parser gets instead of inventing a number. It doesn't promise interviews.

## Private by design

Everything runs in your browser. There's no server, no upload and no account. A draft you're editing is saved in this browser only.

## Develop

```bash
pnpm install
pnpm dev
```

```bash
pnpm test     # Vitest
pnpm lint     # oxlint
pnpm build    # type-check and build static files into dist/
```

The build is static files. It's served by a Cloudflare Worker with static assets (`wrangler.jsonc`), and `public/_headers` sets the security and cache headers. To deploy, put an account API token with Workers Scripts: Edit in `~/.config/shine-eye/cloudflare.env` as `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, then:

```bash
set -a; . ~/.config/shine-eye/cloudflare.env; set +a
pnpm run deploy
```

## How it's built

Vite, React 19, TypeScript and Tailwind v4. Archivo and Martian Mono come from Fontsource.

| Folder | What's in it |
|---|---|
| `src/core` | Reading files and checking them. `extract-pdf.ts` (pdf.js) and `extract-docx.ts` (mammoth and JSZip) pull out text with positions. `layout.ts` groups text into rows, finds column gaps and builds both reading orders. `parse.ts` finds sections, contact details, jobs, education and skills. `checks.ts` turns that into findings. |
| `src/sheet` | The answer sheet: the page drawn line by line, the pins and the original page beside it. |
| `src/check` | The check screens: home, reading, results, and the locked and scanned file screens. |
| `src/job` | Comparing a CV with a job posting: picking out the terms it names and finding them in what the robot read. |
| `src/rebuild` | The editor, the plain preview, the PDF (@react-pdf/renderer) and Word exports, and the before and after. |
| `src/ui` | Shared pieces: buttons, chips, fields, choices, the top bar and footer. |
| `src/lib` | Formatting, verdict wording and small hooks. |
| `src/styles` | Colours, type and the base styles. |

`DESIGN.md` is the design system and `PRODUCT.md` is the product brief. `samples/` holds the HTML sources for the example CVs. The people in them are made up.
