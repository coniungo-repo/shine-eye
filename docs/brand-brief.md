# Brand brief: Shine Eye

Approved 7 December 2026: **name Shine Eye, direction A "Lightbox", light only for v1.** Once a name and direction are picked, this becomes the product's design skill (like `getgbam` and `coniungo`) and the Paper file's tokens.

## What it is

A free CV checker. You drop in your CV and see it the way a hiring robot does: the order it reads your page in, the text it pulls out, what it files where, and what to fix. It runs in your browser, so your CV never leaves your device. No sign-up and no paywall, ever.

It's its own brand, not a Coniungo Labs or GetGbam look.

**Who it's for:** Nigerians applying for jobs, especially abroad or remote, where an applicant tracking system (ATS) reads the CV before a person does. Second: anyone, anywhere, who wants to check theirs.

**The one feeling we want:** *"Oh. So that's what they see."* A moment of clarity, then calm confidence about what to fix.

**What it isn't:** a hype tool. Most "ATS checkers" sell a fake score and fear ("75% of CVs are rejected by robots!"). We're the honest one: we show what really comes out, explain it plainly, and don't invent numbers.

## Name

None of these have been checked for domains or trademarks yet. I'll do that once you've picked a shortlist.

| Name | Why | Watch out |
|---|---|---|
| **Shine Eye** (recommended) | Pidgin for "be sharp, look properly": exactly what the product does for your CV. Warm, memorable, ours. Tagline: *"Shine your eye before you apply."* | Non-Nigerians won't get the joke at first, but they'll still read it as "see clearly". |
| **Parsed** | Says literally what happens to your CV. Clean and global. | Technical. Feels like a dev tool, not something for a nurse applying to the NHS. |
| **Readable** | The outcome you want: "Is your CV readable?" | Generic, and hard to own in search. |
| **CV X-ray** | Instantly explains itself. | Descriptive, not a brand. Lots of similar names already exist. |
| **Seen** | "Get seen." Short and hopeful. | Very hard to search for or get a domain. |

**Use "CV" in the product, not "resume".** It's the word Nigerians and UK recruiters use. "Resume" appears only in page titles and descriptions so Americans find us on Google.

## Two directions

Both are light-first, like your other products, and both share the rules in "Shared rules" below. They differ in mood. I recommend **A**.

### A. "Lightbox" (recommended)

**Mood:** a radiology room. A clean, bright report on the desk, and one dark lightbox on the wall where your CV glows like a film, with the robot's reading path traced over it. Clinical, calm, trustworthy, with one moment of drama.

- **The film is the only dark surface.** The X-ray viewer sits on near-black, and the scan line glows cyan on it. Everything else is a white report.
- **Findings read like a clinician's report:** a one-line verdict, then numbered findings by severity, each saying what happened and what to do.
- **Feels like:** something a careful professional made. Fits a nurse, an accountant or an engineer equally well.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `page` | `#F7F9FA` | Page background | |
| `surface` | `#FFFFFF` | Cards, the report | |
| `ink` | `#0E1418` | Headings, body | 17.6:1 |
| `ink-2` | `#45525C` | Supporting text | 7.6:1 |
| `muted` | `#66737D` | Captions, metadata | 4.6:1 |
| `line` | `#DDE3E8` | Hairlines, borders | |
| `action` | `#0E1418` | Ink, no accent colour (chosen 7 Dec 2026 over teal, petrol and cobalt): primary buttons, selected states, focus rings, underlined links. On the film, buttons are white with ink text. | 17.6:1, white on it 18.6:1 |
| `action-tint` | `#EBEEF0` | Selected toggle and current step on the report | ink on it 15.9:1 |
| `film` | `#0B1217` | The X-ray viewer only | |
| `scan` | `#5EEAD4` | The reading path, on film only (never on white) | 12.8:1 on film |
| `blocker` | `#B42318` | Finding: the robot can't read it | 6.2:1 |
| `serious` | `#B54708` | Finding: it will scramble | 5.1:1 |
| `fix` | `#8A6100` | Finding: worth fixing | 5.3:1 |
| `minor` | `#5B6672` | Finding: small | 5.5:1 |
| `pass` | `#16794A` | Passed checks | 5.1:1 |

**Type:** **Instrument Sans** (Google Fonts, SIL OFL) for everything people read, 400/500/600. **JetBrains Mono** (SIL OFL) for everything the robot "says" (see "Shared rules").

### B. "Stamp"

**Mood:** a Nigerian government office. Warm paper, carbon copies, a red rubber stamp. The verdict lands as a stamp, **READABLE** or **SCRAMBLED**, slightly rotated and inked. Playful and very local.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `paper` | `#F4EFE4` | Page background | |
| `ink` | `#1C1A17` | Text | 15.1:1 |
| `ink-2` | `#55504A` | Supporting text | 7.0:1 |
| `stamp` | `#B3261E` | The one accent: the stamp, primary button | 5.7:1, white on it 6.5:1 |
| `carbon` | `#2B3A8C` | Links, the reading path | 8.8:1 |

**Type:** **Bricolage Grotesque** (SIL OFL) for headings and text, **Courier Prime** (SIL OFL) typewriter for the robot's text.

**Why it's the alternative:** more fun and more shareable, but stamps and "office" humour can feel like they're mocking the user's CV. Its charm also depends on Nigerian context. It pairs best with the name Shine Eye.

## Shared rules (both directions)

**The signature: the reading path.** A thin line that traces the order the robot reads your page. On a one-column CV it runs calmly down the page; on a two-column CV it zigzags across the gap on every line. It's the brand's one motif: the hero, the share image, the loading state and the logo all come from it. Never use it as decoration anywhere else.

**The robot speaks mono, people speak sans.** Anything the robot extracted (raw text, filed fields, evidence quoted from your CV) is set in the mono font. Our explanations and advice are always in the sans. Users learn the difference without being told.

**Colour means severity, nothing else.** Blocker, serious, fix and minor each have one colour, and every finding also carries its word. Never colour alone, and no decorative colour anywhere.

**No score.** No percentages, gauges or grades, ever. The verdict is one honest sentence: "A robot can't read this", "Robots will struggle with this", "Mostly readable, a few things to fix", "Robots can read this cleanly".

**Icons:** Lucide only (ISC licence), 1.75px stroke, 20px. Never draw icons by hand, never use emoji.

**Shape:** 10px radius on buttons and inputs, 14px on cards, 20px on the film viewer. 1px hairlines. One soft shadow, under the film only.

**Motion:** the reading path draws itself once when results appear (about 3 seconds), with a "Replay" link. A scan line sweeps the film while the file is read. Nothing loops after that. Under reduced motion, show the finished path straight away.

**Layout:** 4px base. Container 1200px. Design at 1440 and 390 first. On desktop the results sit side by side, the film on the left and the report on the right. On a phone, the verdict comes first, then the film, then the findings.

## References (Refero Styles shortlist, 7 December 2026)

Picked with tip 03 of the design tricks guide: the three systems on styles.refero.design closest to "an honest, free CV checker that shows what a hiring robot reads". We take lessons from them, not their look.

| Reference | Why it fits | What we take | What we don't |
|---|---|---|---|
| [Grammarly, "Thoughtful editor's desk"](https://styles.refero.design/style/be2af3f3-3886-4d70-973f-f7b5ab8d1a99) | The closest product: a tool that checks your writing and tells you what to fix. | Flat paper surfaces, 1px hairlines instead of shadows, body never under 14px. | Its teal (#027e6f). Ours was nearly the same (#0B7A75), so on 7 Dec 2026 we dropped the accent colour for ink. |
| [Vercel, "Typeset terminal on white paper"](https://styles.refero.design/style/f24daf3a-d43f-4dec-85a9-8ac1d5148a03) | Mono for machine output on a white page, which is our "robot speaks mono" rule. | Mono for small stamps and metadata (file name, line numbers), depth from tone rather than shadow, a strict 4px grid. | Its colourless marketing gradients. |
| [2.AG, "Clinical apothecary under teal"](https://styles.refero.design/style/8b4a1a95-9dbf-4565-ace7-c4cf48eb028a) | A clinical brand that uses one dark surface to present proof. | The dark surface appears only where proof is shown (our film), a white page everywhere else. | Pill buttons, gradient numbers, review grids. |

Also checked and passed on: Augen Pro (too sparse for a working tool), shadcn/ui (too generic).

## Voice

Plain, honest and kind, with a little Naija warmth. We're the friend who works in HR and tells you the truth.

- **Say what happened, then what to do:** "Your two columns got stitched together, so your Education heading was lost. Use one column."
- **Name the robot plainly:** "a hiring robot" or "an applicant tracking system (ATS)" on first mention, then "the robot".
- **Never blame the user.** Fancy templates did this, not you.
- **Be straight about personal details:** "These are normal on Nigerian CVs, but recruiters in the UK, US and Canada leave them out." No judgement.
- **Buttons say what happens:** "Check my CV", "Try an example", "Replay", "Copy the text". Never "Get started" or "Learn more".
- **Banned:** "beat the ATS", "ATS score", "guaranteed", "100% ATS-friendly", "AI-powered", "hack", "optimise", "unlock", "seamless", "empower".

## Logo

**Chosen 7 December 2026: B "Reading order".** Three lines joined in a Z, the order a robot reads in, all in ink on white (on the film, the last line is scan cyan and the rest white). The lowercase wordmark "shine eye" sits beside it in Instrument Sans 600 with -0.035em tracking. No eye icons or robot faces: they're the cliché.

## What I'll design in Paper (checker v1)

1. Logo and wordmark (2–3 options)
2. Home + upload, desktop 1440 and phone 390
3. Scanning state
4. Results for a scrambled two-column CV, desktop and phone
5. Results for a clean CV ("Robots can read this cleanly"), desktop
6. Errors: a scanned image PDF, the wrong file type
7. Share image (1200×630) built from the reading path

## Decisions for you

1. **Name:** Shine Eye, Parsed, Readable, CV X-ray, Seen, or your own?
2. **Direction:** A "Lightbox" or B "Stamp"?
3. **Dark mode:** light only for v1 (my suggestion), or both from the start?
