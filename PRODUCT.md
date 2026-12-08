# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Proposed, not yet confirmed: Astro + React islands, TypeScript, Tailwind v4, pdf.js and mammoth + JSZip in the browser, Cloudflare Pages. Confirmed: everything runs client-side so hosting stays free; the builder uses @react-pdf/renderer for PDF export (Word export library not chosen yet). The code in this folder was written before the design stage and is scratch, not the incumbent design.

## Users

Primary: Nigerian job seekers applying for roles abroad (UK, US, Canada) or remote, where an applicant tracking system (ATS) reads the CV before a person does. Many use designed templates (Canva, two-column, photo, icons) and include details common on Nigerian CVs (date of birth, state of origin, marital status). Secondary: anyone, anywhere, who wants to check a CV.

Job: before applying, find out whether a hiring robot can read the CV, and leave with a version it reads cleanly.

## Product Purpose

Shine Eye shows a CV the way a hiring robot reads it: the order it reads the page in, the raw text it pulls out, what it files where, and what to fix. Then it rebuilds the CV: it starts from what the robot filed, the person corrects it, and Shine Eye exports one plain layout and re-checks its own output in front of them. Success is a person applying with a CV that reads cleanly, without paying or signing up.

## Positioning

The honest checker that also fixes. Competitors sell an invented "ATS score", fear and pretty templates. Shine Eye shows the real extracted text and reading order, explains each problem plainly, and never invents a number. Its builder makes one plain CV and proves it reads cleanly by checking it, instead of claiming "ATS approved". It runs entirely in the browser, so the CV never leaves the device. It knows the gap between Nigerian CV norms and international ones.

## Operating Context

People arrive with a PDF or Word (.docx) CV, often on a phone, often on mobile data. They may be about to apply that day. Two targets: "Applying abroad or remote" (default) and "Applying in Nigeria"; abroad mode also flags personal details, photos, references and length.

## Capabilities and Constraints

- v1 is "check, then rebuild" (decided 7 December 2026):
  - Checker: upload a PDF or Word (.docx) CV and see the reading order, the extracted text, what was filed and what to fix.
  - Rebuild: an editor per section (contact, experience, education, skills and so on), prefilled from what the robot filed; a live preview; one plain one-column layout; export to PDF and Word; an automatic re-check of the exported file.
  - Start from scratch: the same editor, empty, for people with no CV file.
- Not in v1: a template gallery, AI writing help, keyword matching against a job ad.
- Free for everyone, forever: no accounts, no paywall, no tracking.
- No upload: files are read in the browser. Builder drafts are saved only in that browser, and the screen says so.
- Checks: columns, text boxes, tables, header/footer content, junk characters from icon fonts, hidden links, non-standard headings, missing dates, images and photos, tiny text, personal details (abroad), length.
- Never say "ATS approved", "ATS-friendly" or anything that promises an outcome. Show the re-check instead.

## Brand Commitments

- Name: Shine Eye (Pidgin: "be sharp, look properly"). Tagline: "Shine your eye before you apply."
- Brand brief approved 7 December 2026: `docs/brand-brief.md`. Its name, tagline, voice, banned words and "no score" rule stand. The "Lightbox" look (palette, type, materials) is being replaced in a new direction round, decided 7 December 2026 after the first critique; the brief's look sections are superseded once the new direction is chosen.
- Say "CV" in the product; "resume" only in page titles and descriptions for search.
- A small "Made by Coniungo Labs" credit in the footer only. Otherwise its own brand, never the Coniungo or GetGbam look.

## Evidence on Hand

No real CVs, users, statistics or testimonials. Examples use fictional people (Chidi Okeke, Amaka Bello). Never invent stats like "75% of CVs are rejected by robots", user counts or reviews.

## Product Principles

1. Show, don't score: the real extracted text is the proof.
2. Say what happened, then what to do. Never blame the user.
3. Private by construction: nothing leaves the device.
4. Free means free: no download wall, no upsell.
5. Respect Nigerian norms while explaining international ones.

## Accessibility & Inclusion

Works on low-end Android phones and slow connections. WCAG AA contrast, 44px minimum tap targets, keyboard and screen-reader access to every result, reduced motion respected.
