---
name: Shine Eye
description: A CV printed back as a machine-marked answer sheet, so you can see what a hiring robot read and what it skipped.
colors:
  sheet: "#FFFFFF"
  sheet-tint: "#EDF5F0"
  dropout-line: "#CFE6D8"
  dropout: "#7DBF9C"
  dropout-ink: "#1F5E45"
  graphite: "#1C1F22"
  graphite-2: "#4A5056"
  graphite-3: "#646B71"
  mark: "#000000"
  biro-blue: "#1D4FB8"
  blocker: "#B42318"
  serious: "#B54708"
  fix: "#8A6100"
  minor: "#5B6672"
  serious-tint: "#F9EBDD"
  fix-tint: "#F6EEDA"
  minor-tint: "#ECEEF0"
  pass-tint: "#E6ECF8"
typography:
  display:
    fontFamily: "Archivo, sans-serif"
    fontSize: "64px"
    fontWeight: 650
    lineHeight: "64px"
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 80"
  display-phone:
    fontFamily: "Archivo, sans-serif"
    fontSize: "44px"
    fontWeight: 650
    lineHeight: "44px"
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 80"
  headline:
    fontFamily: "Archivo, sans-serif"
    fontSize: "48px"
    fontWeight: 650
    lineHeight: "52px"
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 80"
  headline-phone:
    fontFamily: "Archivo, sans-serif"
    fontSize: "36px"
    fontWeight: 650
    lineHeight: "40px"
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 80"
  title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "22px"
    fontWeight: 650
    lineHeight: "28px"
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 80"
  row-title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "24px"
  lead:
    fontFamily: "Archivo, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: "29px"
  body:
    fontFamily: "Archivo, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "25px"
  label:
    fontFamily: "Archivo, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: "16px"
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 75"
  label-panel:
    fontFamily: "Archivo, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "16px"
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 75"
  chip:
    fontFamily: "Archivo, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: "16px"
  button:
    fontFamily: "Archivo, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "20px"
  button-secondary:
    fontFamily: "Archivo, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "20px"
  wordmark:
    fontFamily: "Archivo, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "28px"
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 87.5"
  robot:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
    fontVariation: "'wdth' 87.5"
  robot-ref:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "16px"
    fontVariation: "'wdth' 87.5"
  robot-quote:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "22px"
    fontVariation: "'wdth' 87.5"
rounded:
  box: "3px"
  box-inset: "2px"
  field: "3px 3px 0 0"
  bubble: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
  "24": "96px"
components:
  button-primary:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.sheet}"
    typography: "{typography.button}"
    rounded: "{rounded.box}"
    padding: "0 22px 0 18px"
    height: "52px"
  button-secondary:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.mark}"
    typography: "{typography.button-secondary}"
    rounded: "{rounded.box}"
    padding: "0 20px"
    height: "48px"
  link:
    textColor: "{colors.graphite}"
    height: "44px"
  top-bar:
    backgroundColor: "{colors.sheet-tint}"
    textColor: "{colors.graphite}"
    height: "64px"
  tab:
    textColor: "{colors.graphite-2}"
    height: "64px"
  tab-current:
    textColor: "{colors.graphite}"
    height: "64px"
  switch-selected:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.box-inset}"
    padding: "0 14px"
  field:
    backgroundColor: "{colors.sheet-tint}"
    textColor: "{colors.graphite}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0 14px"
    height: "50px"
  field-focus:
    backgroundColor: "{colors.sheet-tint}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.field}"
    padding: "0 14px"
    height: "50px"
  chip-serious:
    backgroundColor: "{colors.serious-tint}"
    textColor: "{colors.serious}"
    typography: "{typography.chip}"
    rounded: "{rounded.box}"
    padding: "0 10px"
    height: "26px"
  chip-worth-fixing:
    backgroundColor: "{colors.fix-tint}"
    textColor: "{colors.fix}"
    typography: "{typography.chip}"
    rounded: "{rounded.box}"
    padding: "0 10px"
    height: "26px"
  chip-small:
    backgroundColor: "{colors.minor-tint}"
    textColor: "{colors.minor}"
    typography: "{typography.chip}"
    rounded: "{rounded.box}"
    padding: "0 10px"
    height: "26px"
  chip-filed:
    backgroundColor: "{colors.pass-tint}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.box}"
    padding: "0 12px"
    height: "36px"
  pin:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.bubble}"
    size: "24px"
  pin-phone:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.bubble}"
    size: "22px"
  bubble-done:
    backgroundColor: "{colors.mark}"
    rounded: "{rounded.bubble}"
    size: "18px"
  bubble-current:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.bubble}"
    size: "18px"
  bubble-to-do:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.bubble}"
    size: "18px"
  evidence:
    backgroundColor: "{colors.sheet-tint}"
    textColor: "{colors.graphite}"
    typography: "{typography.robot-quote}"
    rounded: "{rounded.box}"
    padding: "12px 16px"
  row-current:
    backgroundColor: "{colors.minor-tint}"
    textColor: "{colors.graphite}"
    height: "60px"
  passed-panel:
    backgroundColor: "{colors.pass-tint}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.box}"
    padding: "20px"
  answer-sheet:
    backgroundColor: "{colors.sheet}"
    width: "480px"
    height: "640px"
---

# Design System: Shine Eye

## Overview

**Creative North Star: "The Machine-Marked Answer Sheet"**

Shine Eye prints a CV back the way a JAMB or WAEC answer sheet comes out of the marking machine. Drop-out ink is the colour a scanner cannot see, so everything the robot skipped is printed in drop-out green, and everything it read is pencil graphite. Solid black is the machine's own mark: timing marks down the margin, filled bubbles, numbered pins and the one action on the screen. Red and blue biro are kept for the two verdicts that matter: a hard failure, and a pass.

It is a working tool, calm and ruled. The ground is a pure white sheet, divided by hairline green rules into square-cornered boxes, with one soft shadow under the sheet itself and no other depth. Archivo carries every word Shine Eye says: condensed for labels and headlines, normal width for reading. Martian Mono appears only when the robot speaks, so people learn to tell its words from ours without being told.

The world refuses two category defaults: the white card checklist with a score gauge, and the dark "x-ray" screen. No score, percentage or grade appears anywhere. The proof is the robot's own text, line by line, pinned to the place on the sheet it came from.

**Key Characteristics:**
- Pure white sheet, drop-out green furniture, graphite for what was read.
- Black only for marks, selection and the one action.
- Square 3px boxes and hairline rules; circles only for bubbles and pins.
- Archivo at three widths; Martian Mono for the robot's voice.
- One shadow, under the answer sheet.
- Severity in four words and four inks, never colour alone.

## Colors

A white answer sheet printed in two inks a scanner treats differently, with black for the machine's marks and two biro colours kept for verdicts.

### Primary
- **Scanner Mark** (#000000): timing marks, filled bubbles, finding pins, the current tab's underline, checked boxes and the one black button on a screen. White on it reads at 21:1.

### Secondary
- **Drop-out Green** (#7DBF9C): strokes and shapes only: unchecked bubble rings, the dashed drop zone, skipped regions on the sheet. At 2.14:1 on white it never carries text.
- **Drop-out Ink** (#1F5E45): the green that can be read (7.65:1 on white). Form labels, line numbers on the sheet, mono line references in the editor, the privacy note.
- **Drop-out Rule** (#CFE6D8): every hairline: the top bar's lower edge, box borders, row dividers, the sheet's margin rule, bubble joins still to come.
- **Sheet Tint** (#EDF5F0): the form's printed fill: the top bar, field fills, evidence boxes, the drop zone, the current section in the editor, phone form bands.

### Tertiary
- **Blue Biro** (#1D4FB8): passed checks and "this one" only: the passed tally dot, the passed line's tick, counts in the filed chips, the new file's column in the before-and-after table.
- **Pass Tint** (#E6ECF8): the passed panel and the filed chips on the re-check.
- **Red Biro** (#B42318): hard failures only: a wrong file type, no text found ("0 lines"), a locked file.
- **Serious Orange** (#B54708): problems on the sheet and serious findings: read-across gap dots, junk-character squares, the serious chip and tally dot, the underline under a problem word in the robot's text.
- **Worth-fixing Ochre** (#8A6100): the worth-fixing chip and tally dot, and old-file values that were only worth fixing.
- **Small Slate** (#5B6672): the small chip and tally dot.
- **Serious Tint** (#F9EBDD), **Worth-fixing Tint** (#F6EEDA), **Small Tint** (#ECEEF0): the matching chip fills. Small Tint also marks the current row in a scan or an excerpt.

### Neutral
- **Sheet White** (#FFFFFF): the page and the answer sheet. Text on black.
- **Graphite** (#1C1F22): everything read and written: headings, body, read lines on the sheet, the selected segment of a switch, done bubble joins.
- **Graphite 2** (#4A5056): supporting text, the lead under a verdict, finding explanations, unselected tabs.
- **Graphite 3** (#646B71): the field's resting underline, placeholders, quiet counts and subheads.

### Named Rules
**The Drop-out Rule.** Drop-out green means skipped or form furniture: rules, tints, labels, unchecked bubbles and the parts of a page the robot never read. It never marks something the robot read and never fills an action. Text in green is always Drop-out Ink.

**The One Black Button Rule.** Black is the machine's mark. It shows state, selection and the one action; a screen carries at most one black button, and every other action is outlined or a link.

**The Two Biros Rule.** Red biro is for hard failures only: the wrong file type, no text found, a locked file. Blue biro is for passed and "this one" only. Neither is used for links, emphasis or decoration.

**The Grey Attention Rule.** The current row in a scan or a text excerpt sits on Small Tint grey, never blue, so blue keeps meaning passed.

## Typography

**Display Font:** Archivo at 80% width, weight 650 (with sans-serif)
**Body Font:** Archivo at normal width (with sans-serif)
**Label/Mono Font:** Archivo at 75% width for labels; Martian Mono at 87.5% width for the robot (with ui-monospace)

**Character:** One variable family does the work of a printed form: condensed and heavy for the verdict, condensed and spaced capitals for the form's labels, plain width for anything people read at length. Martian Mono is the machine's typewriter, narrowed so a CV line fits a column.

### Hierarchy
- **Display** (650, 64px/64px, 80% width, -0.03em; 44px/44px on phone): the home headline only.
- **Headline** (650, 48px/52px, 80% width, -0.03em, balanced wrap; 36px/40px on phone): the verdict, one sentence, on every result, scan and error screen.
- **Title** (650, 22px/28px, 80% width, -0.02em): section and group headings such as "Serious", "Before and after" and "How it read the page". The editor's own headings sit between title and headline: a 32px/36px page title and a 26px/32px form heading (24px/30px on phone), same weight and width.
- **Row title** (600, 17px/24px): finding titles and scan step titles.
- **Lead** (400, 19px/29px, Graphite 2): the line under a verdict and under the home headline, up to 680px wide.
- **Body** (400, 16px/25px): finding explanations and "To fix" lines, up to 580px (about 75 characters). Supporting lines, tallies and links step down to 15px.
- **Label** (600, 13px/16px, 75% width, 0.06em, uppercase, Drop-out Ink): names inside a box: the file strip, evidence boxes, table heads. **Label panel** is the same at 14px, naming a column, panel or form step.
- **Robot** (400, 14px/20px, Martian Mono at 87.5% width): file names and the robot's extracted text. **Robot ref** at 13px/16px for line references and sheet line numbers; **Robot quote** at 15px/22px for evidence quoted in a finding.

### Named Rules
**The Robot Speaks Mono Rule.** Martian Mono is only for the robot: its extracted text, line references ("lines 5–18") and file names. Shine Eye's own words, counts and advice are Archivo.

**The Form Label Rule.** Condensed uppercase labels name a field, a column, a table head or a step, as on a printed form. They never sit above a headline as a kicker.

**The 13px Floor Rule.** Nothing on screen is under 13px, including pin numerals, chips, line numbers and helper text.

## Layout

Desktop is designed at 1440px with a centred 1200px container; phone at 390px with 24px side margins. The spacing scale is a 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96.

The top bar is 64px on Sheet Tint with a drop-out hairline beneath: logo left, the "Check a CV" and "Rebuild a CV" tabs beside it, the privacy note right in Drop-out Ink. On phone it splits into a brand row and a 44px tab row, and the note shortens to "Not uploaded".

Every result, scan and error screen opens the same way: the FILE / PAGES / CHECKED FOR strip, then the verdict headline and its lead on the left, with the actions right-aligned to the bottom of the block (36px block padding, 28px gaps), closed by a drop-out hairline. Below, the sheet column (480px) and the report column (672px) sit side by side with a 48px gutter, the sheet on the left. Home pairs a 640px form column with a 480px example sheet, 80px apart. The editor runs three columns: 240px section list, 456px form, 440px live preview.

On phone the order is verdict, then the sheet, then the findings. The editor's actions sit in a fixed bottom bar: a 52px square back button and the black button filling the rest.

Repeated rows are 60px tall and laid on fixed lanes so pins, chips and line references line up down a list: a 24px pin, a 108px chip slot, a flexible title, a 96px right-aligned line reference and a 20px chevron. Tap targets are at least 44px; text links sit in 44px rows.

## Elevation & Depth

The system is flat and ruled. Boxes, rows and panels are separated by 1px drop-out hairlines and tint fills, never by shadow. The one exception is the answer sheet, which lifts slightly off the page like paper on a desk; the CV preview in the editor is also a sheet and carries the same shadow.

### Shadow Vocabulary
- **Sheet** (`box-shadow: 0 1px 2px rgba(28,31,34,0.06), 0 18px 40px rgba(28,31,34,0.10)`): under the answer sheet and the CV preview page, nowhere else. The 1200×630 share image scales it up to `0 2px 4px rgba(28,31,34,0.06), 0 24px 56px rgba(28,31,34,0.14)` at its larger size.

### Named Rules
**The One Sheet Rule.** Only a sheet of paper casts a shadow. Everything else is flat, and depth comes from rules and tints.

## Shapes

Every box has the same small corner: 3px on buttons, chips, the file strip, evidence boxes, option boxes, step numbers and the drop zone. Fields round only their top corners (3px 3px 0 0) so the underline runs square along the bottom, like a ruled answer line. Inside the segmented switch the selected segment drops to 2px to sit inside its frame.

Circles are reserved for the form's own marks: bubbles (16–20px), finding pins (24px, 22px on phone) and tally dots (10px).

Line weights carry meaning. 1px drop-out hairlines draw structure. 1.5px strokes outline secondary buttons, field underlines and unchecked bubbles. 2px marks focus and the current bubble's ring. A 3px black underline marks the current tab. The drop zone is the only dashed box (1.5px dashed Drop-out Green).

The sheet itself is drawn, not photographed: black 12×6 timing marks down a drop-out margin rule, graphite bars for read lines, a graphite hairline with a serious-orange dot where the robot read straight across a gap, serious-orange outline squares for junk characters, a dashed drop-out circle with hatching for a skipped photo, drop-out-green bars inside a dashed frame for a page that is only a picture, and a graphite hairline frame, unfilled, for a sidebar region.

### Named Rules
**The Square Corner Rule.** Boxes are 3px and never rounder. Anything round is a bubble, a pin or a tally dot.

## Components

### Buttons
Plain, heavy and certain, like a filled-in bubble.
- **Shape:** square-cornered (3px).
- **Primary:** Scanner Mark fill, white Archivo 17px/600, 52px tall, 18px left and 22px right padding with a 20px line icon; full width on phone (56px for the home file picker). One per screen.
- **Secondary:** transparent with a 1.5px black border, black 16px/600 text, 48px tall, 20px side padding. Small editor actions ("Add a job") use a 1.5px graphite border at 44px.
- **Links:** Graphite, 15px at 500 or 600, 1px underline offset 3px, inside a 44px row.
- **Hover / Focus:** not drawn yet. When built, keep them in black and graphite; the focused field's 2px black rule is the precedent.

### Chips
- **Severity chips:** tint fill with the severity ink, Archivo 13px/600, 26px tall, 10px side padding, 3px corners: Serious, Worth fixing, Small. These words are used everywhere: chips, the tally and group headings.
- **Tally:** a 10px dot in the severity ink beside "2 serious" in Graphite 15px/600; passed uses a Blue Biro dot.
- **Filed chips (re-check):** Pass Tint fill, 36px tall, 12px side padding, the section name in Graphite 14px/600 and its count in Blue Biro.

### Cards / Containers
There are no cards. Content sits in ruled boxes.
- **Corner Style:** 3px.
- **Background:** white, or Sheet Tint for evidence and form bands; Pass Tint for the passed panel.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px Drop-out Rule.
- **Internal Padding:** 12px 16px for evidence boxes, 10px 16px for strip cells, 18–20px for form groups and panels.
- **File strip:** ruled cells for FILE, PAGES and CHECKED FOR, each a 13px label over a mono value; the target is shown as bubbles. It sits above every verdict.
- **Evidence box:** a label ("What the robot read, line 9") over the robot's words in Robot quote; the word that went wrong is underlined 1px in Serious Orange, offset 4px.

### Inputs / Fields
- **Style:** Sheet Tint fill, 1.5px Graphite 3 underline, top corners 3px, 50px tall (48px in the desktop editor), 14px side padding, Graphite 16px text. The label is Graphite 14px/600 above; the line it came from is right-aligned in 13px mono Drop-out Ink ("from line 13"); helper text is 13px Graphite 2 below.
- **Focus:** the underline becomes 2px black, with a black 1.5px caret.
- **Checkbox:** a 20px black square, 3px corners, white tick.
- **Options:** 52px boxes. Selected: 1.5px graphite border and a filled 20px black bubble. Unselected: 1px drop-out border and a 1.5px Drop-out Green ring.
- **Drop zone:** Sheet Tint with a 1.5px dashed Drop-out Green border, 32px by 24px padding, holding the one black button.

### Navigation
- **Top tabs:** Archivo 16px (15px on phone); current is Graphite 600 with a 3px black underline on the bar's lower edge, others Graphite 2 at 500.
- **Report tabs:** "What to fix", "What the robot read", "What it filed": 40px tall, 32px apart, the current one underlined 3px in black, counts beside them in 14px Graphite 2.
- **Segmented switch:** "What the robot saw" / "Your original", and "Edit" / "Preview" on phone. A 1px drop-out frame with 3px padding; the selected segment is Graphite with white 14px/600 text.
- **Editor sections:** 16px bubbles (done filled, current ringed, to do in Drop-out Green), the current section on Sheet Tint, and a 4px bar under each name showing how much of the page it takes.

### Answer Sheet (signature)
The CV reprinted as the robot read it: a white sheet (480×640 on desktop) with a 1px drop-out border and the sheet shadow. Timing marks run down the margin in reading order, every fifth line numbered in 13px mono Drop-out Ink. While the file is being read, the lines still to come show as drop-out outlines and pale bars, and the current line sits on a Small Tint band with a black pointer. A legend below repeats the swatches in 15px Graphite 2, with a "Replay the reading" link. The reading fills the marks and bubbles once, in order, and does not loop.

### Finding Pins and Rows
- **Pins:** black circles (24px, 22px on phone) with a 2px white ring and white Archivo 13px/700 numerals, placed at the end of the region they mark. The same number leads the finding row, so the sheet and the list point at each other.
- **Rows:** 60px, a drop-out hairline above, lanes as in Layout. An open row indents its detail 36px: the explanation in Body Graphite 2, the evidence box, then "To fix:" in Graphite with those two words at 600.

**The Severity First Rule.** Findings are grouped by severity, not by cause: Serious, then Worth fixing, then Small, then one passed line. People arrive about to apply, often that day, so the order of work matters more than the taxonomy. The cause is stated in each group's subhead ("Both come from the two columns", "Quick changes, big difference abroad"), and each finding row links to its numbered pin on the sheet.

### Progress Bubbles
- **Bubble row (phone scan and editor):** 18px circles. Done is filled black; current is a 2px black ring with a 7px dot; to do is a 1.5px Drop-out Green ring. Joins are 1px Graphite behind you and 1px Drop-out Rule ahead.
- **Step list (desktop scan):** 60px rows with 20px bubbles and the same three states; the current row sits on Small Tint. Counts Shine Eye makes ("PDF, 1 page") are Archivo; the robot's position ("line 15 of 27") is mono.

### Before and After (re-check)
A ruled table comparing the old file with the one Shine Eye made. Rows are divided by hairlines; the check is Graphite 16px/500; old-file values are in the ink of their severity (Serious Orange or Worth-fixing Ochre); new-file values are Blue Biro at 600. Column heads use the 13px label.

### Clean Result
**The Quiet Clean Result Rule.** A clean result does not push the rebuild. There is no black button: "Check another CV" is outlined and "Rebuild it plain anyway" is a link. The passed panel (Pass Tint, Blue Biro tick, 20px padding) says what to fix, if anything, before applying.

## Do's and Don'ts

### Do:
- **Do** print what the robot read in Graphite (#1C1F22) and what it skipped in drop-out green, on a pure white sheet (#FFFFFF).
- **Do** keep one black button per screen: Scanner Mark fill, 52px tall, 3px corners. Make every other action outlined or a link.
- **Do** set the robot's words, line references and file names in Martian Mono at 87.5% width, and everything Shine Eye says in Archivo.
- **Do** group findings by severity (Serious, Worth fixing, Small), state the cause in each group's subhead, and link each row to its numbered pin.
- **Do** use the same severity words in chips, the tally and group headings, and pair every severity colour with its word.
- **Do** show the robot's own text as the proof, in an evidence box, with the problem word underlined in Serious Orange.
- **Do** lay repeated rows on fixed lanes: 24px pin, 108px chip slot, 96px right-aligned line reference.
- **Do** keep tap targets at least 44px and text at least 13px.

### Don't:
- **Don't** show a score, percentage, gauge or grade. The verdict is one sentence.
- **Don't** set text in Drop-out Green (#7DBF9C); use Drop-out Ink (#1F5E45).
- **Don't** use Red Biro for anything but hard failures, or Blue Biro for anything but passed and "this one".
- **Don't** highlight the current row in blue; use Small Tint grey.
- **Don't** give anything but a sheet a shadow; separate everything else with hairline rules.
- **Don't** round a box past 3px or use pill shapes; circles are for bubbles, pins and tally dots.
- **Don't** put a condensed uppercase label above a headline as a kicker.
- **Don't** put a black button on a clean result.
- **Don't** drift back to the white card checklist with a score gauge, or to a dark "x-ray" screen.
