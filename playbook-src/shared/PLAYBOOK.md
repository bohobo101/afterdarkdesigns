# PWA Playbook

Single source of truth for every PWA built from this kit. Written so that any developer can adopt it: "the developer" is whoever owns the app, and "Claude" is the AI assistant that builds it. Harvested on 8 December 2026 from cello (Vite, React, JS), shrunken-head-pdf (Vite, React, TS) and MauritianCreole (Next.js static export, TS, Tailwind v4).

Tags: **[KIT]** reuse in every app (the default where no tag is shown). **[APP]** belongs to one app only. **[PICK]** the apps disagree, so a default is proposed. **[?]** open question.

How it is organised: 1 Working with the developer, 2 Principles and sources, 3 Foundations, 4 Words, 5 Components, 6 Patterns, 7 Setup and platform, 8 Per-app differences, 9 Checklists, 10 Quiz rules, 11 Lessons learned, first-day checklist, testing, using Claude and GitHub well, and borrowed ideas.

## 1. Working with the developer
- Usage-limited plan: concise replies, batch work, say when a fresh chat would save tokens.
- Missing permission, repo or access: ask for it straight away with a tappable card, and never send the developer to Project settings or any other screen to find it (developer, 30 Dec). Attach a repo the session can reach yourself before asking.
- Use the lowest model that can do the job: Haiku for small edits, Sonnet for most building, Opus only when stuck.
- Ask questions with quick-reply buttons (decision cards). Say what the developer needs to do in one short list, or say "nothing yet".
- Decision cards: use one card, with 2 to 4 options and a recommended one, for any choice that changes the goal or cannot be undone.
- Explain every manual step in beginner terms: what we are doing, why, then numbered steps with one action each, using the exact button and menu names. Mac steps must be very simple. Say what success looks like.
- Check before making a document unless a file was asked for. Documents: Garamond 12pt, double-spaced, numbered pages.
- One branch and one draft PR per change. Merge only when told "merge". Never publish or deploy without asking.
- GitHub minutes can run out (suggested wording, the developer to approve). Each private repo's checks and deploys use free GitHub Actions minutes: 2,000 a month. A busy week can use most of them, and when they run out, checks and deploys stop until the next month. Claude tells the developer this at the start of every project, and again before a large run. To check usage, open GitHub, then Settings, then Billing and licensing, then Actions. GitHub also emails at 90%. Habits that save minutes: keep PRs as drafts, push once per app per bundle, build previews only for ready PRs, no nightly deploys, and merge related changes together. Bundling saves roughly 60 to 70% (an estimate, not measured). Usage hit 90% on 31 Dec 2026.
- Copy: UK English, no em dashes, no padding. Write "device", not "phone": the apps also run on laptops, and Shrunken will be a Google extension (developer, 14 Dec).
- In replies, say "the developer" and "Claude" instead of "I" and "you", so it is always clear who does what.
- Cloud sessions cannot sign in: ask the developer to check signed-in screens on their phone. Send screenshots of UI changes.
- After a deploy: hard refresh (Cmd+Shift+R). A stale service worker is the first suspect when "it doesn't work".
- Local deploy script asks for `y` before publishing.
- Terminal gotcha: pasted commands can land twice on one line. Fix: Ctrl+C, `clear`, type the command by hand, Enter once. A new Terminal window needs `cd` into the project first.
- Handover: keep `CLAUDE.md` plus `docs/HANDOVER.md` current; start new chats with "Read CLAUDE.md and docs/HANDOVER.md, then carry on."
- Show phone (390px) and desktop (1280px) screenshots in the thread with every PR that changes what people see. The developer cannot open preview links (developer, 9 Dec).
- All app and playbook copy is in the developer’s tone of voice (developer, 10 Dec). Claude may draft app copy, marked "Suggested wording"; the developer approves or rewrites it before it ships (developer, 29 Dec). This overrides any app rule that says the developer writes all copy.
- Suggest, then approve (developer, 14 Dec): Claude may suggest the best wording, clearly marked "Suggested wording", from checked facts. The developer rewrites or approves it before it ships. Nothing ships unmarked.
- Claude in Chrome (the browser extension tools): load all the tools in one ToolSearch call, and stop and ask after 2 or 3 failed attempts. When a site will not load for Claude, offer a /bp prompt straight away, instead of asking the developer to paste text (developer, 10 Dec).
- afterdarkdesigns.co.uk is called "afterd" (developer, 10 Dec).
- Copy mauritian's `bp` skill (`.claude/skills/bp/SKILL.md`) into the kit. It never asks the browser extension to type passwords or secrets.
- Alt text for real images is approved by the developer before it goes live.
- Privacy pages written by Claude are drafts until the developer checks them.

## 2. Principles and sources
Goal for the apps (developer, 14 Dec): every app should be finished, polished, accessible and optimised for maximum reach, so that Ko-fi support can grow. This does not apply to afterdarkdesigns.co.uk or to dashboards and data visualisation in general. Every app change is checked against that goal, and the apps are not left half-finished.

Rule: borrow proven patterns instead of inventing them, then apply the kit's own tokens (`components/kit.css`). Sources: GOV.UK Design System (GDS), Skyscanner Backpack, IBM Carbon, Atlassian and Airbnb. Where they disagree, accessibility (WCAG 2.2 AAA, section 3.1) wins, then the kit's existing rules.
| Area | Borrow from | What and why |
|---|---|---|
| Spacing | Backpack, Airbnb | Both use a fixed scale. Kit keeps the 8px grid (8, 16, 24, 32, 48). No odd values |
| Type scale | GDS | Few sizes, generous line height, 70ch lines, sentence case. Kit uses Lexend (body) and Source Serif 4 (headings), as sports massage does. Montserrat stays an [APP] override |
| Buttons | GDS | One primary button per screen; Cancel, Reset, Clear and Preview are links (section 5.1); no greyed-out buttons. Kit keeps `.kit-primary`, `.kit-quiet`, `.kit-danger`, 48px minimum height. 8px radius from Backpack (section 5.1) replaces the pill shape |
| Forms | GDS | Visible labels above fields, hint text, one question per screen where possible, error summary that takes focus. Never placeholder-as-label |
| Error states | GDS, plus section 5.4 | Message beside the field and a summary at the top. Say what to do. Never colour alone |
| Cards | Airbnb | Image or icon, one clear title, one action, 12px radius, generous padding (24px). Whole card tappable only if it has one action |
| Navigation | Backpack, GDS | Few top-level items, current page marked in text (not colour alone), back link always available, footer holds the rest |
| Feedback and progress | Airbnb, Backpack | Instant, specific, friendly. See sections 5.4 and 5.6 |
Reconciling with existing rules:
- Skyscanner and Airbnb use soft colour and small grey text. Do not copy that. Text stays 7:1 and no text is smaller than 1rem, footers included (section 3.2).
- GDS uses a yellow focus ring with dark outline. The kit already does (section 3.1). Keep it on every interactive element.
- Brand colour, ornament and tone stay [APP] (section 3.4). The styleguide fixes structure, not decoration.
- UX best practice checks before any new screen: one main goal, one primary action, plain words, visible status, easy undo or back, 44px targets, works at 320px wide (the same as 400% zoom) and 200% zoom, keyboard only, screen reader.
- If an app needs a pattern the kit lacks, copy it from the source above, note it here, and add a component to the kit.

Where the playbook borrows from (counted on 15 Dec 2026, before this table was added; each name or short form counts once per mention):

| Source | Mentions | Share | Bar |
|---|---|---|---|
| Skyscanner Backpack | 31 | 51% | ████████████████████ |
| GOV.UK Design System (GDS) | 15 | 25% | ██████████ |
| Airbnb | 7 | 11% | █████ |
| IBM Carbon | 4 | 7% | ███ |
| Atlassian | 4 | 7% | ███ |

In words: Backpack is named 31 times (51 per cent of all mentions), GOV.UK 15 times (25 per cent), Airbnb 7 times (11 per cent), IBM Carbon 4 times (7 per cent) and Atlassian 4 times (7 per cent), 61 mentions in all. Shares are rounded, so they add up to 101. The bar is a picture of the numbers, not extra information: the numbers say the same thing, so nobody has to see the bars or tell colours apart.

Which system to follow when the kit has no rule (sweep of all decisions, 10 Dec):
- GOV.UK is the closest match to the developer’s values: plain words, access for everyone, no tricks, one thing per screen. It wins on structure, forms, errors and accessibility.
- Atlassian is the closest match to the developer’s tone: practical, warm, with a wink at good moments (section 4.5). It also sets how tokens are named (section 3.4).
- Backpack wins on buttons, motion, shadows and label length. IBM Carbon wins on notifications and empty states.
- Airbnb is used for cards only.
- Motion timings, banner types, button rules and label wording: sections 3.5, 3.6, 4.4, 5.1 and 5.5 (from Backpack, 10 Dec).

## 3. Foundations

### 3.1 Accessibility baseline
- Contrast: WCAG 2.2 AAA, 7:1 text; test with axe-core via Playwright [KIT].
- Targets: buttons and form fields 48px tall; every other target at least 44px by 44px (WCAG 2.5.5, AAA). Links stacked in a list or menu are targets too, so each row is 44px; only links inside a sentence are exempt.
- Focus: yellow GOV.UK focus (#ffdd00 with a dark underline), 3px, on every interactive element. Draw it with `outline` (a transparent outline under a `box-shadow` is fine), because a `box-shadow` alone disappears in forced colours (Windows high contrast).
- Focus is never hidden behind the sticky header or the bottom tab bar (WCAG 2.4.11 and 2.4.12): set `scroll-padding-top` and `scroll-padding-bottom` to the bar heights, and check by tabbing through a long page.
- Skip link as the first focusable item, 44px tall when shown; focus the `h1` on route change.
- Non-text contrast: field borders, icons that carry meaning and the focus ring reach at least 3:1 against what is next to them (WCAG 1.4.11).
- Language of parts (WCAG 3.1.2): every word or phrase not in English carries its own `lang` (Mauritian Creole `lang="mfe"`, French `lang="fr"`, Italian music terms `lang="it"`), so screen readers say it properly.
- Orientation (WCAG 1.3.4): never lock it. The manifest uses `"orientation": "any"`.
- No timing (WCAG 2.2.3): nothing closes or moves on by itself on a timer. A timed activity (for example timed revision) always offers an untimed choice.
- Moving content (WCAG 2.2.2): any animation that runs for more than 5 seconds stops by itself or has a Pause button. Reduced motion stops it at once.
- Forced colours: check every screen with forced colours on; borders that show a control's shape use a real border (transparent if needed), not only a background. Fixed bars (header, tab bar) lose their gradient there, so give them `background: Canvas`, or page text shows through behind the labels.

- Shared floor: `base.css` (section 7.11) gives every app the scroll padding and forced-colours rules above. Set `--base-pad-top` and `--base-pad-bottom` if the bars are taller.

### 3.2 Typography
- Typography [KIT]: Lexend (body), Source Serif 4 (headings, bold), bundled with @fontsource so every device sees the same. Body 1.125rem, line height 1.6, letter spacing 0.01em; h1 2rem, h2 1.5rem, h3 1.25rem. Matches the sports massage app. Montserrat or another face is an [APP] override where the brand calls for it.

Set in the kit's CSS tokens (`components/kit.css`, the `--kit-fs-*`, `--kit-fw-*` and `--kit-lh-*` tokens). Sizes are rem, so they follow the reader's browser setting. Sizes and faces match the sports massage app. Weights are the kit standard for every app.

| Element | Size | Weight | Line height | Font stack | Notes |
|---|---|---|---|---|---|
| Body text | 1.125rem | 400 | 1.6 | Lexend, Arial, system-ui, sans-serif | Letter spacing 0.01em. Lines at most 70ch. |
| Lead paragraph | 1.25rem | 400 | 1.6 | as body | First paragraph under a heading only. |
| h1 | 2rem | 700 | 1.25 | Source Serif 4, Georgia, Times New Roman, serif | One per page. Letter spacing 0. |
| h2 | 1.5rem | 600 | 1.25 | as h1 | Sentence case. |
| h3 | 1.25rem | 600 | 1.25 | as h1 | Sentence case. |
| Buttons | 1.125rem | 600 | 1.25 | as body | Minimum height 44px. Label in sentence case. |
| Links | inherit | 400 | inherit | as body | 2px underline, 0.3em below the text (section 5.2). Never bold. |
| Labels and legends | 1.125rem | 600 (legend 700) | 1.4 | as body | Visible label above the field, never placeholder only. |
| Tags and chips | 1rem | 600 | 1.25 | as body | |
| Small text, captions, footer, cookie bar | 1rem | 400 | 1.5 | as body | Never below 1rem (16px). |

Rules:
- Two faces only: Lexend for reading, Source Serif 4 for headings. Montserrat or another face is an app override and must say why (brand, section 3.4).
- Bold is for headings, buttons and labels. Body text never goes above 400.
- Lexend and Source Serif 4 come from `@fontsource`. Import Lexend latin 400 and 700 (weight 600 uses the 700 file), and Source Serif 4 latin 400, 600 and 700. Every app imports them itself, so the same faces show on every device.
- The dyslexia-friendly setting (section 3.2) keeps these sizes and changes only the spacing. Sports massage's setting also switches to Atkinson Hyperlegible [APP].

- The rows of hearts in the Ko-fi box are decoration (`aria-hidden`, no words), but keep them at 1rem too so no audit flags them (live apps had 14px and 15.75px on 30 Dec).
- Minimum text size: 1rem (16px) for all text, everywhere: footers, tags, credits, captions, the Ko-fi pill and screen-reader-only text included. Larger, darker text over pale and small.
- No all capitals (`text-transform: uppercase`), not even for small tags such as "Start here". Capitals are harder to read, especially for dyslexic readers, and some screen readers spell them out. Use sentence case.
- Dyslexia-friendly: generous line height and letter spacing, light but not thin type (afterdarkdesigns).

### 3.3 Spacing and layout
- No centred text (developer, 30 Dec 2026). Text is left-aligned, the footer and its Ko-fi box included: paragraphs, headings, link lines, credits and button labels that wrap. The Ko-fi box button is the one exception: it is centred under the text on every screen size (developer, 30 Dec 2026). The hearts stay centred. Only the icon labels in the tab bar sit centred under their icons. A page column may be centred on the screen; the text inside it starts at the left.
- Spacing: 8px grid, 70ch maximum line length, 12px radius cards [KIT].
- Wide screens: a photo fills the sides, the app sits on a solid panel, about 1,100px maximum column. Every app uses the same column, Mauritian included (developer, 15 Dec 2026).
- Page width [KIT, decided 15 Dec 2026, draft PR for the developer’s approval]: one maximum column of 1100px (`--kit-page-max`) and one gutter (`--kit-gutter`): 16px below 768px, 24px from 768px. Every band uses it: header inner, page content, footer inner, tab bar inner. Backgrounds run full width; only the content sits in the column. Apps take these tokens from `components/kit.css` and wrap content in `.kit-wrap` or the equivalent, so no app keeps its own width. Check at 320, 412, 768 and 1280px: no horizontal scrolling at any of them.
- Fixed bars: a fixed bottom tab bar adds `padding-bottom: env(safe-area-inset-bottom)`, and the page gets bottom padding equal to the bar height, so the last content and the footer are never hidden under it.
- Layout shift: every image has `width` and `height` (or an aspect ratio), and images below the first screen load lazily, so nothing jumps while the page loads.

### 3.4 Colour and imagery
- Colour palette, ornaments and tone of each app are [APP] (cello: blue-and-white chinoiserie; mauritian: off-black with pastel fills; shrunken: its own).
- Fuchsia (developer, 30 Dec 2026): one fuchsia everywhere, #A30876, always paired with white. White on it, or it on white, is 7.4:1 (AAA). Use it for fills, lines, icons and rings. On cream or pale grey it drops below 7:1 (6.7:1 on #F7F4EC, 6.4:1 on #EFEFEF), so fuchsia words there use the dark fuchsia, #8E0868 (8.8:1 on white, 8.0:1 on #F7F4EC, 7.7:1 on #EFEFEF). The old pink, #E6549D, is only 3.4:1 with white: don't use it. In the shared Ko-fi files these are `--kofi-decor` and `--kofi-heading`.
- No neutral greys (developer, 15 Dec: "I hate grey"). One exception, approved by the developer on 30 Dec: the footer card in sports massage uses a light grey (#EFEFEF, AAA) with a coloured band (section 5.10). Keep other greys out. Use a tinted wash from the app's own palette for stripes, borders, secondary backgrounds and quiet text, and keep 7:1 for text. Pick a complementary wash where the palette allows (sports massage: warm peach `#FBEEE6` against teal). Kit default: `#FBEEE6`.
- Grey still in the kit: `--kit-tint: #e6e6e6` (the `kit-grey` button, used for "Add a screenshot" in the feedback form). Fix to a palette wash when the kit next changes.
- Token names (Atlassian, read 10 Dec 2026): name a token by what it is for, not by its value. Order: foundation, then property, then an optional modifier, for example `color.text.danger` or `color.icon.success`. In CSS that becomes `--kit-color-text-danger`. New kit tokens follow this; existing names such as `--kit-error` stay until they are next touched.
- Photos are used sparingly, and only when they show the thing they sit beside (developer, 31 Dec 2026: "the images don't match the modules"). A place photo belongs on that place, a recipe photo on that recipe. If no photo clearly fits, use an icon tile (section 5.32) or plain text, never a stand-in photo. Suggested wording, the developer to approve.
- Neighbouring cards never share the same colour or picture. A step darker each time counts as different (section 5.32). Inclusive imagery: varied skin tones, mostly women.
- Emoji skin tone: always the default yellow, never white or pale (developer, 10 Dec; section 5.4).
- Light or dark: each app has one colour scheme and does not switch with the device setting (Mauritian is dark; the others are light). Set the CSS `color-scheme` to match (so form controls and scroll bars match) and `theme-color` to the header colour. A dark app checks every colour at 7:1 on its dark background, as a light app does. [?] the developer may later want a dark version of the light apps; that would be a new decision.

### 3.5 Shadows (Backpack, read 10 Dec 2026; full guidelines still to come)
- Three shadow levels: sm is the resting state for a card, lg is the hover state for a card, and xl is reserved for floating elements such as a floating action button.
- Shadows add distinction and lift only. Never use a shadow to show state on its own (sections 3.1, 3.7 and 6.1 still apply).
- Kit: cards keep the 12px radius (section 3.3). Use sm at rest and lg on hover for tappable cards, and xl only for a floating button or sheet.

### 3.6 Motion
Source: Skyscanner Backpack (skyscanner.design), read by the developer in Chrome on 10 Dec 2026. Backpack says its full animation guidelines are still to come, so only the timings it gives are used. Where Backpack differs from a decided kit rule, the kit rule wins and the difference is noted. Empty states and toasts are not in Backpack and are not covered here yet.
- Default timings from Backpack: 50ms for the smallest moves, 200ms for small ones and 400ms for larger ones. Short distances use the quicker timing and long distances the slower one.
- Motion gives feedback only. No autoplay, no flashing, and no looping animation except the progress paw prints in section 5.6.
- Reduced motion: when the device asks for less motion, keep the same state change as text or colour, so nothing is lost (the global reduced-motion rule in section 5.6 already does this).

### 3.7 Icons
- Icons [KIT]: decorative spots (Ko-fi, support) use emoji marked `aria-hidden` (☕ 😔). Functional UI icons (navigation, actions) use Material icons generated into a local file (tree-shaken, no network request). Never convey meaning by icon or colour alone; pair with words.
- An icon sits on the left of the button text, with a gap of 8px. This matches the Ko-fi tea icon, `☕`, which comes before the label.
- Buttons with a left icon have left-aligned text (`justify-content: flex-start; text-align: left`, already in `.kit-btn`), so wrapped lines line up under the label, not under the icon. The developer agreed 10 Dec.
- Size the icon at 1.25em, so it follows the button text size. Use `components/kit.css` class `kit-icon` on an SVG, or a `<span aria-hidden="true">` for an emoji.
- A decorative icon next to visible text is `aria-hidden="true"` and `focusable="false"`. The label carries the meaning.
- An icon-only button is never allowed. Keep the label visible, or add `aria-label` and a visible tooltip on hover and focus.
- Icons are the colour of the button text (`currentColor`), so they pass the same 7:1 contrast as the text.
- Exception: the external-link icon (`ExternalIcon`) goes on the right, after the label, because it means "opens in a new tab". Keep it there.

### 3.8 Audit gaps (15 Dec 2026, the developer chose to fix all)
- Focus is never hidden: set `scroll-padding-top` and `scroll-padding-bottom` to the header and tab bar heights, and check by tabbing through each page.
- Focus always uses `outline`, not only `box-shadow`, so it shows in Windows forced colours. Test in forced colours.
- No timed messages: a toast or banner stays until it is closed or the next action. Any timed activity (such as timed revision) offers an untimed choice (WCAG 2.2.3, AAA).
- Motion that runs longer than 5 seconds (such as looping paw prints) stops after 5 seconds or has a Pause button (WCAG 2.2.2).
- Form help: `autocomplete` on every personal field, `inputmode` for numbers and email, never block paste, never ask for the same thing twice, and no `autofocus` on page load (only inside a dialog).
- Set `color-scheme` and `theme-color` to match the app's one colour scheme (no switching).
- Bottom tab bar: `padding-bottom: env(safe-area-inset-bottom)` on the bar, and page bottom padding equal to the bar height.
- Every image has `width` and `height`; lazy-load images below the fold; use the progress pattern in 5.6, not spinners.
- Explain an unusual term on first use, and link to a glossary where the app has one.
- Non-text contrast: borders of fields, icons and focus reach 3:1 against their background (WCAG 1.4.11).

## 4. Words

### 4.1 Who is speaking: "I", "me" and the developer
Rule (developer, 8 Dec): in app text, "I", "me" and "my" always mean the person using the app. Never use them for the developer. Use "the developer" or "the developer’s app" where no name fits. Always make clear whom a sentence is about.
- Right: "I can't afford it right now" (button, the user speaking). "Treat Becks to a cup of tea". "Tell us all about it" (feedback form). "Delete my account" (the user's own account).
- Wrong: "Treat me to a cup of tea", "Buy me a cuppa", "tell me all about it and I'll squish it". A reader cannot tell whether "me" is them or the developer, and on the same screen as "I can't afford it" it reads as the user asking to be treated.
- Buttons, links and form labels are written in the user's voice ("Yep, fine with me", "My progress"). Everything else about the developer uses the name.
- "Us" and "we" are allowed when they clearly mean the app and its developer together, as on the feedback form ("tell us all about it and we will try to squish it", decided by the developer 8 Dec) and the cookie bar ("Can we also count which lessons get used?"). Not for the Ko-fi card wording, which names the developer. The exceptions are the signed Ko-fi notes: the Support section note and the timed card's intro, where "I’m Becks" is allowed (section 5.10).
- Avoid "they", "it" and "he or she" when two people could be meant. Repeat the name instead.
- Ko-fi wording lives in `lib/kofi.ts` and names the developer.
- Before merging any app text change, search the text for "me", "my" and "I" and check each one.

### 4.2 Spelling, plain English and labels
- OUP British English: -ise spelling (never -ize), serial comma, single quotation marks, curly apostrophes, "per cent" in running text. GOV.UK plain English, sentence case, front-load key words, low reading age, no jargon, no em dashes.
- Never reword the same control in different places. Consistent labels everywhere.
- Never invent facts. Flag unverified content in data (`reviewed: false`) and in an OPEN-ITEMS doc; show a small "Sources" link; credit photos with licence (Wikimedia CC BY / BY-SA). Important for an anatomy app.
- No closing full stop on single words and short phrases (labels, buttons, card text) in every app (decided 8 Dec). Full sentences keep it; question and exclamation marks stay. Strip at display time with a `plain()` helper (mauritian `src/lib/text.ts`).
- Contractions (developer, 15 Dec 2026): app wording uses contractions with a curly apostrophe: "you’ve", "you’re", "it’s", "doesn’t", "can’t", "isn’t", "we’ve", not "you have" (as a helping verb), "you are", "it is", "does not", "cannot", "is not". Keep the full form where the contraction would sound stiff ("have" as a main verb: "if you have a question"), where the full form is needed for emphasis, and in legal text (privacy notice, terms). Changing existing text needs the developer’s approval.
- Plain language at about reading grade 9 (section 4.4), short words first. One term for one thing, used everywhere (shrunken: always "compression level"). Sentence-case labels. Progress labels must be unambiguous, with status in words.
- Unusual words (WCAG 3.1.3 and 3.1.4, AAA): explain a technical term or abbreviation in plain words where it first appears in a lesson or page, and link it to a glossary where the app has one.
- Errors in plain words, always followed by the error code in brackets so it can be looked up (`lib/errors.ts`). Never blame the person.

### 4.3 Tone of voice
- Voice [APP wording, KIT principle]: encouragement in the developer’s own voice, warm, cheeky and British ("Well done, you!", "clever little sausage", "Oopsie"). Praise only follows a real pass or right answer; a miss gets kindness, never a softened score. No "so close" unless it really was (within 20 percentage points of the 80 per cent pass mark). Lines picked by a seed so they never flicker.

### 4.4 Labels and words (Backpack's content guidelines, read 10 Dec 2026; adapted to the kit)
- Plain language. Aim for a Flesch reading ease of about 59 and a grade level of about 9, which is Backpack's target. Use the simplest word: buy becomes "get", help is "help", refund stays "refund", extra stays "extra".
- No jargon. Explain any technical term in plain words the first time it appears.
- Be conversational: contractions are fine, write to one reader, and start a sentence with "And" or "But" when it helps.
- Keep sentences to about 15 words, and never over 25. Split long ones. Use bullets for lists. One idea per paragraph.
- Lead with the action or outcome: "To create your account, enter your email", not "Enter your email to create your account".
- Remove any word that does not change the meaning. Say each thing once.
- Apologise once if the app is at fault, then offer a way forward. Show empathy instead when it is not. Section 5.4 keeps the kit's "Oops!" lead word.
- Ask nicely in body copy: "Please read the safety info", not "Read the info". Thank the person when they give time or feedback, whether the news is good or bad. Never on a button (section 5.1).
- Who "I", "me" and "we" refer to is set by section 4.1, which wins over Backpack's "you, not we" rule. The person using the app is the subject where possible.
- Titles start with the place, then the item, in the same order on every screen: "1st position · D string · Session 1 of 10" (Cello, 15 Dec 2026). Use one separator throughout.
- Buttons say what happens in one plain verb: "Open piece", not "Try it anyway". Drop hedges such as "anyway" and "just" (Cello, 15 Dec 2026).
- Never say where something is on the screen (developer, 30 Dec): no "above", "below", "the link above" or "at the top of the page". It should be obvious, so name the thing instead: "The table shows the compression level for each file", not "The table below shows".
- Example wording: Claude may suggest it, marked "Suggested wording". The developer rewrites or approves it before it ships (developer, 14 Dec). Until then it is marked "[copy from the developer]".

### 4.5 Tone by moment (Atlassian voice and tone, read 10 Dec 2026)
- Be practical and direct when someone is stuck or has an error. No jokes there.
- Save the wink (the developer’s cheeky lines, section 4.3) for moments when people feel successful or relieved, such as a pass or a finished job.
- Be gentler and give more guidance to new or confused people.
- A line that is funny once can grate on the tenth time. Vary it or keep it rare (section 4.3 picks lines by a seed).
- Wording: Claude may suggest it, marked "Suggested wording"; the developer rewrites or approves it (section 1). Until then, mark it "[copy from the developer]".

### 4.6 Plainspoken and genuine (Mailchimp's content style guide voice, read 15 Dec 2026, summarised in our own words)
- Be plainspoken: short, everyday words, no jargon and no corporate padding.
- Be genuine: say what is true, kindly, and never oversell. This matches the no-guilt and no-inflated-scores rules.
- Be clear first: the person should know what happened and what to do next. Clarity beats cleverness.
- Use light humour only where it fits and never at the expense of someone who is stuck (section 4.5). Humour that gets in the way of the task goes.
- The developer’s own copy always wins over this section. Claude's wording stays a suggestion, marked "Suggested wording", until the developer approves it (section 1).
- This is a rule only. No existing app text changes because of it.

### 4.7 Language names (developer, 30 Dec 2026; Mauritian Creole PR 162 and follow-up)
- Write each language's name in that language, so a learner can find it: "Français" and "English", never "French" or "Anglais" next to each other in the wrong language.
- A language switch shows the language it switches to, in its own language. In English, the switch reads "Français". In French, it reads "English".
- Use `lang` on the name so screen readers pronounce it correctly (section 3.1).
- Ask on first visit only where the device language is the one offered, and always let the learner change it in the menu.
- Labels for these switches are suggested wording, approved by the developer before they ship (section 1).

### 4.8 Languages for the whole app (suggested wording, B3x to approve)
- An app can offer English, Français, Español and Deutsch for all its screen text. English is the source. A line with no translation shows English, so nothing breaks.
- Detect the device language on first load. Ask once only where the device language is one the app offers (`LanguageAsk`), and always let the learner change it in the menu (`LanguageChoice`, a radio group with the legend "Language" in the current language).
- Write the language names in their own language (section 4.7) and set `lang` on each one.
- Keep each app's translations in its own dictionaries, one file per language. Never translate by machine without a check: an Opus review is needed before a language ships, and any wording is a suggestion until B3x approves it.
- Shared code is the kit's `lang` bundle: `lib/lang.ts` (rules) and `components/Language.tsx` (hooks and controls).

### 4.9 Languages and localisation: what 4.8 does not cover (suggested rules, the developer to approve)
Why: the developer asked on 1 Jan 2027 how the playbook covers languages. Section 4.8 sets up the languages, and this section adds the rules it leaves out.

- Banner with an English option. The language offer (`LanguageAsk`) names the language in its own words and has a button to switch, plus an "English" choice. Never change the language without a tap.
- Globe icon and flags in the picker. The menu entry (`LanguageChoice`) has a globe icon. Each name shows its flag beside it, and the current language is marked in words, not only by colour.
- Glossary for technical terms. Keep a short list (for example "sign in", "offline") with the approved translation in each language, so the same word is always used.
- Leave names and notation alone. Musical notes (C, D#), Creole words and product names are not translated. Record them once in the glossary.
- Untranslated-text check. A script lists any visible English string left in a non-English file, and fails the build (7.9).
- Search and links. Each language gets its own web address, such as /fr/, with hreflang links between the versions (Google Search Central, multi-regional pages). Switching language on one page alone gives search nothing to index. No special AI file is needed for this.
- Bulk find and replace. After any bulk change to translated text (an emergency number, a product name), re-read every changed sentence. The replacement must keep the verb form, the capital letter and the person ("their doctor" is not "your doctor"). Search the result for leftovers such as `$1`.
- Memory aids. Write each one again in the new language, never word for word. An acrostic needs one word for each item in its list, and any joke in the explanation must still fit the new words.
- Made-up words. Check any unusual verb or medical term in a published dictionary or glossary before it ships.
- Checks after the last edit. A second model reviews the final text, not an earlier draft, and the automatic wording checks (`translation-check.mjs`) run again after every fix.
  - English keeps its addresses. Other languages add a prefix to the same path: `/pieces/` becomes `/fr/pieces/`.
  - Each version is real HTML built before any JavaScript runs, with its own `lang`, title, description and canonical address.
  - Every version lists all the versions, itself included, as `hreflang` links, with English as `x-default`, on the page and in the sitemap. The `seo` bundle does this when a page has `lang` and `alternates`.
  - Only publish a language version of a page whose words are translated. A page left in English under `/fr/` is a duplicate, not a translation.
  - The address decides the language: call `enableLangPaths()` so that `/fr/` shows French and the language picker moves to the matching address.

## 5. Components

**Component index** (what each piece is called in the kit and where its rules are). Pieces marked "no kit component yet" exist in one app and are documented here so the next app copies them.

| Piece | Kit file | Section |
|---|---|---|
| Buttons, links, footer | `kit.css`, `Footer.tsx` | 5.1, 5.2, 5.15 |
| Sign-in form, password field | `PasswordField.tsx`; sign-in form: no kit component yet | 5.3, 5.19 |
| Success and failure messages, Done | `Message.tsx`, `Done.tsx`, `Face.tsx` | 5.4, 5.6 |
| Banners, toasts, update banner | `UpdateBanner.tsx` | 5.5, 5.22 |
| Progress path and paws | `Progress.tsx` | 5.6 |
| Expandable text, Show more | `Expandable.tsx`, `ReadMore.tsx` | 5.7, 5.8 |
| Ko-fi: footer box, tea pill, support section, tip card, link, tip redirect | Shared bundle `kofi` (section 7.10): `TipBox.tsx`, `TipPill.tsx`, `SupportSection.tsx`, `SupportCard.tsx`, `KofiLink.tsx`, `TipRedirect.tsx`, `kofi.css`, `lib/kofi.ts` | 5.10 |
| Screenshot tour | afterd only | 5.11 |
| Empty, 404, offline | `EmptyState.tsx`, `NotFound.tsx`, `OfflineNotice.tsx` | 5.12, 5.15 |
| Header, menu, tab bar | `AppHeader.tsx` | 5.13 |
| Favourites | `FavouriteToggle.tsx` | 5.14 |
| Save prompt, delete account | `SavePrompt.tsx`, `DeleteAccount.tsx` | 5.15 |
| Striped rows and tables | `kit.css` | 5.16 |
| On/off switch | no kit component yet | 5.17 |
| Account page, sync status, install, share | no kit component yet | 5.20 to 5.23 |
| Feedback form | `FeedbackForm.tsx` | 6.4 |
| Report a fact or word | no kit component yet | 5.24 |
| Permission notice, teacher note | app-only | 5.25, 5.26 |
| Icon tiles, folded corner on the current one | `kit.css` | 5.32 |
| Superusers page | app-only (sports massage, mauritian) | 5.28 |
| Quiz screens | app-only | 5.27, 10 |
| Cookie bar | removed 9 Dec, history only | 6.6, 6.10 |
| Privacy, contact, terms, data stored, analytics | `templates/docs/PRIVACY-TEMPLATE.md`, `firestore.rules` | 6.6, 6.8, 6.9, 6.10 |

### 5.1 Buttons
From GOV.UK, via shrunken:
- One big primary button per screen; Cancel, Reset, Clear and Preview are links, not buttons. Each table row has at most one bordered button.
- Pop-ups: the main action is large and on top, Cancel underneath.
- No greyed-out buttons anywhere (decided 8 Dec, GOV.UK): hide a button until it can be used, or let it run and explain what is missing. Never use the `disabled` attribute on a button, including while something is saving or sending: ignore extra taps while busy (keep a `busy` flag and return early), and show what is happening in a status region (section 5.6).
- Confirmations use the kit's own dialog or typed "delete" pattern (section 6.3), never the browser's `confirm()` or `alert()` pop-ups, which cannot be styled, read badly on phones and block the page.
- Warn before doing the same thing twice by accident; never overwrite a person's file or make duplicates.
- Celebrate real achievements (shrunken's "Hooray" banner for space saved, cello's milestone cards).
- Toggle buttons (e.g. save heart) keep a constant label and carry state in `aria-pressed`.
- A button can never sit inside a link.

From Backpack (10 Dec 2026):
- One primary button per screen, as section 2 already says. Backpack's wording is the same: the primary button is the single key action.
- A destructive action (delete) needs a confirmation step. The kit already has one: type "delete" to confirm (section 6.3). Keep that.
- Button labels (Backpack, read 10 Dec 2026): start with a verb that names the action, keep the label to 3 words or fewer, use sentence case, and say what the action does in context (for example "Turn on alerts"). Do not use "learn more" or "click here", and do not repeat the same label on one screen.
- Exception, decided by the developer: the Ko-fi buttons ("Treat Becks to a cup of tea", "I can't afford it right now", "I've already donated") keep their wording. They are four words or fewer and are not verb-led, but the developer chose them for the warm tone, and they fall under section 4.1.
- No "please" or "thank you" on a button. Those words belong in body copy only (section 4.4).
- Arrows on a button only for going back or next, or when the button leaves the app for a third-party site. Otherwise a button needs no arrow.
- Back and Next (Backpack style, the developer 10 Dec): at the foot of a step-by-step flow or a long guide, Back is an outlined secondary button with a left arrow, on the left. Next is the primary button with a right arrow, on the right. Each names where it goes. These are the arrow exception to section 3.7 (arrow on the outer side).
- Icon-only buttons: Backpack allows them, but the kit's rule in section 3.7 stands. An icon-only button is never allowed.
- Button styles adopted from Backpack (developer, 10 Dec 2026): primary, secondary, link and destructive styles; default and large sizes; 8px radius on every size and style. The 8px radius replaces the pill shape in section 2.
- Pill exception (developer, 15 Dec 2026, confirmed 30 Dec): the white Menu button in the header, its inline tab links and the tea pill keep their round pill shape (`border-radius: 999px`). Every other button is 8px.
- Button states: hover and loading come from Backpack. Disabled does not. The kit keeps "no greyed-out buttons" (decision 16): hide the button until it can be used, or let it run and explain what is missing. While loading, ignore extra taps and show progress (section 5.6).
- Destructive buttons: Backpack needs a checkbox or a confirmation modal. The kit's typed "delete" confirmation (section 6.3) meets that rule.

- Button width [KIT, suggestion from the audit of 30 Dec 2026, for the developer to approve]: a button is as wide as its label, plus its padding and icon. Never stretch it across a panel, card or form unless it is the single primary action of a phone-width form, and then say so in the PR. Left-align the label (section 5.1, icons). Keep the 48px tap target and AAA contrast.
  - Good: "Continue with Google" sized to its words, left-aligned, sitting under the intro text.
  - Bad: the same button stretched to the full width of a sign-in panel, with the label floating in the middle (fixed on 30 Dec 2026 in Shrunken PR 108, sports massage PR 140, Cello PR 149 and Mauritian PR 153).
- Button shape [KIT, suggestion, for the developer to approve]: 8px radius on every button (section 5.1 Backpack rule). A pill shape is a bug, even where a theme's default shows one (sports massage's sign-in buttons showed pills on 30 Dec 2026; not yet fixed).
- Decision, 30 Dec 2026 (the developer asked Claude to decide on UI best practice): a phone-width form may make its one primary button full width. Every other button is content-width. Shape is 8px everywhere, so pills go in the next pass of each app.

### 5.2 Links and footer
- Links that open a new tab [KIT]: `target="_blank" rel="noopener"`, plus visually hidden text " (opens in a new tab)" (cello, mauritian); shrunken shows it as visible text. Default: hidden text for icon-style links, visible text for plain text links. Every new-tab link also shows a small visible external-link icon (decided 8 Dec 2026), marked `aria-hidden` so the hidden text is the only thing read aloud; icon-style buttons that already carry an arrow or external icon need no second one.
- Link underline [KIT, decided by the developer 10 Dec]: a 2px underline set 0.3em below the text, so it sits well clear of the letters. CSS: `text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.3em; text-decoration-skip-ink: auto`. Hover makes the line 3px. Skip-ink breaks the line around any descender (g, j, p, q, y) it would still meet, which fixes the heading problem found in sports-massage PR 37. Buttons, the Ko-fi link, the skip link and nav links keep their own styling. Replaces the 9 Dec rule (1px line drawn as a background under 0.2em padding). Apps change over next time they are touched.
- Footer [KIT, 30 Dec 2026, the developer]: the Ko-fi tip box is its own block above the footer card, and everything else sits in a soft grey card (section 5.10). Order: the Ko-fi tip box, then in the card Feedback on its own line, a "Footer" heading with the faded credits and Show more, then Privacy, Contact, Terms (Shrunken only, AGPL), the iOS hint, and the licence and source lines last. Iconless text, left-aligned. Not Feedback buried in the middle.
- Footer text wraps onto a new line on small screens and never causes sideways scroll. Check at 390px (section 7.6).
- Underline every text link and link-style button, with room below the underline (section 5.2: 2px line, 0.3em offset).

### 5.3 Password and sign-in fields
Source: the portfolio password gate in `scripts/encrypt-portfolio.mjs` and its styles.
- Visible label "Password" above the field, never placeholder-only.
- Password managers: real `<form>`, a hidden read-only username field (`autocomplete="username"`), and `autocomplete="current-password"` on the password field (`new-password` when creating one). This lets the browser save and fill it.
- Show or hide: the password is shown by default (`type="text"`), with a small eye button at the right of the field, labelled Show or Hide (decided by the developer, 30 Dec 2026). It is 48px high, has no border, and carries its state in aria-pressed (`components/PasswordField.tsx`, as afterd and the kit do since kit PR 30). Its visible word is its accessible name, so do not make it icon-only.. The button keeps visible words, "Hide password" or "Show password", carries `aria-pressed`, and is 44px. The field re-hides on submit. This replaces the older "Hide password" checkbox.
- Typing aids off: `autocapitalize="off"`, `autocorrect="off"`, `spellcheck="false"`. Trim spaces before checking.
- Minimum length: 10 characters for app accounts (decided; enforce in the form, as Firebase only requires 6). The portfolio gate password stays at 12.
- While checking: keep the button active but ignore extra taps (section 5.1), and show "Checking password, please wait." in a status region (`aria-live`).
- Wrong password: "That password isn’t right. Please check it and try again." in an error region with a left accent border, `aria-invalid="true"` on the field, focus returned to the field. Say what is wrong and what to do, without blaming.
- Targets: 48px high fields and buttons; focus ring 3px in the accent colour.
- Forgotten password link on every sign-in form (cello: "I've forgotten my password").
- Google sign-in button: the Google "G" icon sits on the left and the label is left-aligned, as in section 5.1 (Cello, 15 Dec 2026).
- Help the browser help people (WCAG 1.3.5, 3.3.7 and 3.3.8): `autocomplete` on every personal field (`email`, `name`, `current-password`, `new-password`), `type="email"` or `inputmode` where it fits, never block paste, never ask for the same thing twice in one flow, and no puzzle or memory test to sign in.
- Never store or log the password; secrets live in repo secrets (`PORTFOLIO_PASSWORD`), never in the repo.
- Saving the password: on submit, switch the field to `type="password"` so browsers and password managers offer to save it, and restore the shown state if the password is wrong (afterd PR 40). Where the page never reloads after sign-in, also store it with the browser's Credential Management API (afterd PR 51).

- Error summary: when a form fails, the rule in 5.19 applies here too. List every problem above the form, each linked to its field, and move focus to that list. (Borrowed idea 1, 11.7.)

### 5.4 Failure and success messages
Rule: never show content by colour alone. Every message has a friendly graphic, a bold lead word and words that say what happened and what to do.
- Graphics (developer, 15 Dec 2026: both face sets are allowed, and each app is free to choose whichever looks best; the kit ships Fluent Emoji): the failure face is Microsoft Fluent Emoji "frowning face" (MIT licence), via `components/Face.tsx` and `lib/faces.ts`, with the SVG and its licence in `assets/fluent-emoji/`. Failure: the frowning face, with "Oops!" then a clear sentence saying what to correct. Success: a thumbs up (👍, the default yellow, `aria-hidden`), with "Good job!" then a short sentence. Example: "Oops! Looks like that email address isn't right. Try again." The Done screen uses our own drawn cat (section 5.6). The face and thumbs up are decoration (empty `alt` or `aria-hidden`); the words carry the meaning.
- Skin tone (developer, 10 Dec): any emoji or graphic with skin uses the default yellow. Never white or pale, because white is not the default for everyone. The success thumbs up follows this.
- Licence: MIT allows use in public and private repositories. Keep `LICENSE.txt` next to the SVGs and name "Fluent Emoji by Microsoft, MIT licence" on the privacy or credits page. No other credit line is needed.
- Rawpixel faces (developer, 15 Dec 2026: allowed again, per app): each app chooses freely, by what looks best, between the rawpixel.com faces from Magnific and Fluent Emoji. Rules: never in a public repository, because the free licence forbids redistributing the files (afterd is public, so it never uses them); keep the credit "Image by rawpixel.com on Magnific" on the page or footer where they are used; one set within an app keeps it consistent. every app use them today. The Noun Project set and OpenMoji are still not used.
- Components: `ErrorMessage`, `SuccessMessage` and `ErrorFromException` in `components/Message.tsx`, styles `.kit-message` in `kit.css`. Failure has a solid red border (`--kit-error`) and success a solid dark green border (`--kit-ok` #2e7d32, from Cello's ok colour). Both have the same weight, so the box shape matches; the face and the words tell them apart, not the colour alone.
- ARIA: failures use `role="alert"` (read out at once), success uses `role="status"` (read out politely). Emoji are `aria-hidden`; the words carry the meaning.
- Sits with other rules: `explainError()` in `lib/errors.ts` keeps plain words plus the error code in brackets (section 4.2), so a failure reads "Oops! Enter an email address in the correct format, like name@example.com (auth/invalid-email)". Field-level errors (section 5.3) keep `aria-invalid="true"` and focus return; the message component is for the summary at the top and for results of actions (sign in, save, delete).
- Success wording stays calm: no streaks, praise ladders or nudges (CLAUDE.md non-negotiables).
- Mount the message in the page before it is filled, or render it after the action; do not move focus to a success message, but do move focus to the first problem on a failure.

### 5.4a Dead ends: point to the next best action (developer, 1 Jan 2027)
- Every dead end (page not found, offline, sign-in failure, save failure) says what happened in one line, then offers one main action and, after it, another way on. Use the shared `Problem` piece (section 7.11).
- The main action gets the person back to the right place; the other way on is what they most likely came to do (the lessons in a learning app).
- Offline: "Try again", and say what still works. Sign-in failure: try again or reset the password, and keep what was typed. Save failure: keep what was typed, offer "Try again", and say it is safe on this device only if it is.
- Never blame the person, never a dead end with only an error code.
- Approved wording (developer, 1 Jan 2027). Not found: "404. This is not the page you're looking for", "Come on, let's get you back to the right place.", button "Go to home", then the next lesson and other links. Crash: "Oops! Something went wrong", "Your saved progress is still on this device. Come on, let's try that again." (leave out the first sentence where nothing is saved), button "Reload the page". Other messages follow the same voice and are suggestions until the developer approves them.
- Every app catches crashes (`CrashGuard.tsx`, or `error.tsx` in Next), so a broken page is never blank.

### 5.5 Banners and notifications
- Four banner types, from Backpack: Info, Success, Warning and Error. Use each type only for its own kind of message. Add no decoration and no new colours.
- A dismissible banner never holds anything the user needs to finish a task. Put that information on the page.
- No links in a banner's default state.
- Notification types (IBM Carbon, read 10 Dec 2026): inline (next to the related item, stays until fixed or dismissed), toast (short, brief, for a system update), and actionable (one optional button; it takes focus, so use it sparingly). Use an inline message for a task result and a toast only for a quick system update.
- Placement: inline messages sit near the related item and never cover other content. Toasts appear at the top of the content, under the header, never over the header or the Menu button. Only one banner or toast at a time, not sticky.
- Dismissal and timing: inline messages, banners and toasts stay until the person closes them or takes their next action. Nothing clears on a timer (section 3.1, WCAG 2.2.3), because some people need more time. Modals only when the person must act straight away.
- Users can switch off noncritical notifications. Kit rule (section 5.5): every toast has a close button.
- Every message says what happened and what to do next.
- A confirmation after an action (saved, sent) can offer one short action such as "Undo". The kit's failure and success messages in section 5.4 still apply to results of actions.
- Dismissible notices remember "hidden" per device.
- Status updates in `role="status"` / `aria-live` regions; toasts have a close button.
- Offline: when an action needs the network and there is none, say so in words ("You're offline, so this can't be sent yet." [copy from the developer]), keep everything the person typed, and offer Try again. Never lose input.

### 5.6 Progress
Rule: when something runs in the background, say what is happening, in plain words with numbers where known. Never show a blank screen or an unexplained spinner.
- Component: `Progress` in `components/Progress.tsx`, styles in `kit.css`. Wording helper in `lib/progress.ts` (`progressDetail('Uploading', 14, 'file')` gives "Busy uploading 14 files.").
- Wording: the bold line says what is happening ("Busy uploading 14 files." or "Busy saving your changes."), then the calm line "Breathe, hydrate, have a little wiggle." No "Have a little patience" line.
- Amount known (`done` and `total`): a winding path fills as the job runs, and 14 full-size cat paw prints (24 units) weave from side to side of the path, 22 to 30 units away, facing the direction of travel. They cross the line between prints but never sit on it, and each appears as the fill reaches it. Same layout as the web preview (`getSpots`, approved by the developer 10 Dec). The percentage is large (2.25rem, bold, the kit's display font Source Serif 4, section 3.2) in the top right of the box, with 96px right padding on the text lines so they never run under it.
- Amount not known: the paw prints appear one by one along the bottom in a slow loop. The loop stops after 5 seconds and the prints stay still while the words keep updating (section 3.1, WCAG 2.2.2).
- ARIA: `role="status"` with `aria-live="polite"`. A visually hidden native `<progress>` carries the value for screen readers. The path and paws are `aria-hidden` decoration, and the percentage is shown as text, so it is never colour alone.
- Reduced motion: no looping or fading. The loop version shows all paw prints still. The path version still fills and shows paws as the bar passes them, because that is real progress.
- Finish: at 100 per cent the progress is replaced by a success-style message (`components/Done.tsx`, the same card pattern as section 5.4, not a big banner) that keeps the title of what was done, for example **Done! 14 files uploaded** (no closing full stop; build it with `doneDetail('uploaded', 14, 'file')`), with a small black-and-white cat to its left. The cat is our own original drawing (no licence or credit needed). The words carry the meaning and the cat is decoration (`aria-hidden`). It blinks now and then, and the global reduced-motion rule stops that. If the job failed, show a failure message (section 5.4) instead, never "Done!".
- Show it for anything over about one second. On finish, replace it with a success message (section 5.4) or a failure message with what to do next.
- No fake progress: never show a path or bar that is not tied to real work.

### 5.7 Expandable text
Rule: fold long lists and secondary text into a tap-to-open section, using the native `<details>` and `<summary>`. No custom JavaScript accordion. This is how "fold long pages into tap-to-open sections" (section 6.1) is done.
- Component: `components/Expandable.tsx` with `.kit-expandable` in `kit.css`. Plain HTML version on the site: `<details class="features"><summary>Key features</summary><ul>…</ul></details>`.
- The summary replaces a heading plus list. It is a sentence-case label in the display font (Source Serif 4), at least 1.5rem, with the whole row tappable (44px minimum height).
- Closed by default. Never opens by itself, and never hides anything essential: the main action, errors, and anything needed to finish a task stay visible.
- Indicator is a "+" that becomes "−" when open, on the right in the accent colour. It is decoration only; the browser announces expanded or collapsed state, so meaning is not carried by the symbol alone (section 3.7).
- Hide the default triangle (`list-style: none` plus `::-webkit-details-marker`) so only the +/− shows.
- Focus: the standard kit focus ring (yellow with dark outline, section 3.1). Do not remove it.
- One level only. Do not nest expandables or use them for navigation.
- Several on one page are independent (no "only one open at a time"), so people never lose their place.
- Exception to "never opens by itself": a fold opens when a link points straight at it (the address ends in its id), so a link such as "feedback form" lands on the open form (Mauritian PR 83).

### 5.8 Fading long text with Show more and Show less
Rule: for one long paragraph or block where the start is useful on its own, show the first few lines, fade them out at the bottom to show there is more, and add a "Show more" button that becomes "Show less". Use `Expandable` (section 5.7) instead when a whole section or list can be folded away behind a heading.
- Component: `components/ReadMore.tsx` with `.kit-readmore` in `kit.css`. `lines` sets how many lines show while collapsed (default 4).
- The fade is a hint only. The words "Show more" and "Show less" carry the meaning, so it is never colour alone.
- Button: a real `<button>` with `aria-expanded` and `aria-controls`, the standard link-button style, 48px minimum height. It sits under the text, never over it.
- All the text stays in the page, so screen readers read it all whatever the state. Short text gets no fade and no button.
- Expanding never moves focus. Collapsing keeps focus on the button.
- Reduced motion: no height animation. The kit's global rule turns transitions off.
- Never use it to hide errors or anything needed to finish a task.

### 5.9 Folds and dialogs
- MobileFold: secondary content open on wide screens, folded on phones behind a 44px toggle.
- Shared: `components/Fold.tsx` (bundle `controls`): a `details` section whose heading sits inside the summary, 56px tall, opens itself when the page link points at its `id` (for example `/progress/#feedback-h`). Use it for long, rarely needed parts of a page; use `Expandable` (5.7) for text.
- Summary shows the count in words, such as "2 of 5 sessions done", with a status word (Done, Next, In progress). Never a colour or badge alone (Cello, 15 Dec 2026).
- Credits and small print kept unobtrusive. Plain black and white native `<dialog>` for dull utility pop-ups and confirmations.

### 5.10 Ko-fi
- Shared component [KIT]: the Ko-fi pieces are the `kofi` bundle, copied unchanged into each app (section 7.10). All four PWAs use it: every app (30 Dec 2026). Colours come from the `--kofi-*` tokens at the top of `components/kofi.css`; each app sets its own. An app with lighter type, such as Mauritian Creole, also sets `--kofi-strong` to 500.
- Page: ko-fi.com/afterdarkdesigns; links carry `?ref=<placement>` so Ko-fi shows where the click came from. Every link opens in a new tab (section 5.2).
- Persistent passive links (updated 10 Dec, the developer): footer on every page, the tea pill under the first intro text, and one static Support section on the Account (or Settings) page, headed "Psst, do you like this app?" like the card, using `components/SupportSection.tsx`. Always visible. Apart from the one timed card (rules below), nowhere else: no floating tip button, no thank-you ask after install or sign-in.
- Button centred (developer, 30 Dec 2026): every Ko-fi button in a card or section is centred under its text on every screen size: the timed Psst card (`SupportCard.tsx`) and the Account Support section (`SupportSection.tsx`), as well as the footer tip box. The words stay left-aligned, the photo stays beside the heading, and the button is never full width. Suggested wording for the card is unchanged.
- Subtle-border cards [KIT, from sports massage PR 130 and the topaz look; a suggestion until the developer approves]: the card has no hard border. Its edge is a soft shadow and an 8px decorative band on top. Exact values: `border: 0`; `border-radius: 12px`; top band `linear-gradient(90deg, #8E93EC, #3FB3C9)` at `top / 100% 8px no-repeat`; body `linear-gradient(160deg, #F7F4EC 0%, #EEE8F6 100%)` (pearl to lilac); `box-shadow: 0 2px 8px rgba(74, 40, 120, 0.12)`; padding-top 24px. Text ink #0E2A33 is 13.7:1 on #F7F4EC and 12.5:1 on #EEE8F6; links #004E60 are 8.5:1 and 7.8:1; the terracotta and headings #8E0868 are 8.0:1 and 7.3:1. All AAA. The band is decorative and carries no text.
- Grey footer card (developer, 30 Dec 2026, sports massage PR 130; a suggestion until the developer approves the look): `background: #EFEFEF` with the same band, shadow and radius. Ink #0E2A33 is 13.1:1, links #004E60 8.1:1, headings #8E0868 7.7:1 (all AAA). Fallback tint #F3F1F6: 13.4:1, 8.3:1, 7.9:1.
- Footer box (developer, 30 Dec, the Mauritian Creole box from PR 141, now the kit standard): a wavy edge top and bottom, no border or fill, a row of hearts, then the developer’s photo (64px, round, with a ring) beside the heading, the line, and one filled button centred under the text. The button is always the same colour as the wavy lines (developer, 30 Dec), so that colour (`--kofi-decor`) must give white text 7:1. It is the kit's fuchsia (section 3.4), with white, in every app alike (developer, 30 Dec). Only a dark app, such as Mauritian Creole, sets its own. Text is left-aligned. On every screen size the button is centred under the text, so the box reads as one balanced block (developer, 30 Dec 2026, request from a desktop screenshot; phones already centred). It is never full width. Component: `components/TipBox.tsx`, which sits above the footer card. The app passes the developer’s photo (`assets/becks.jpg`) as `photoSrc`. Colours are each app's own, through the `--kofi-*` tokens.
- Footer order (developer, 30 Dec 2026, corrected 30 Dec: the Ko-fi box is above the card, not inside it). Read top to bottom, the Ko-fi box first, then the footer card, with the useful things first and the legal lines last:
  1. The Ko-fi tip box, as its own block ABOVE the footer card, not inside it. Heading, line and button (below).
  2. The footer card: a soft grey card (section 5.2) holding everything below.
  3. Feedback, when the app has it, on its own line at the top of the card.
  4. A "Footer" heading, then the credits (photos, bundled tools) in a faded section with "Show more" and a down chevron that flips when open, using `ReadMore` (kit) or `FooterFold` (Cello). The fade matches the card's grey.
  5. Privacy, Rules of use (Shrunken only) and contact.
  6. The iOS hint.
  7. The licence and source lines at the very bottom of the card.
  Never put credits outside the card, never bury Feedback in the middle, and never put the Ko-fi box inside the card. Text is left-aligned; the button is centred under the text. The "Footer" heading is a suggestion; the developer approves the wording.
- Every Ko-fi link points at the app's own `/tip/<spot>` page (click counting, below), which forwards to https://ko-fi.com/afterdarkdesigns?ref=<spot> in a new tab.
- Tip pill (developer, 30 Dec): under the first intro text, never in the header. `components/TipPill.tsx`: filled with the app's button colour (`--kofi-fill`, the same as the tip card's button), 1rem text, with the new-tab icon. `HeaderTip.tsx` is gone.
- Text size: the header tip, the menu tea link and the footer box use 1rem text, like all other text (section 3.2). No exception for the footer (developer, 15 Dec): keep things compact through spacing, never smaller text.
- Live wording. This table is made from `lib/kofi.ts` by `npm run playbook:wording`, and the kit's tests fail when the two differ. To change a line, change it there. The Support section note and the timed card intro are signed, so "I" and "me" mean the developer there and nowhere else (section 4.1).

<!-- kofi-wording:start -->
| Where | Wording |
|---|---|
| Alt text for the photo of Becks | Becks, who makes this app |
| Tip box heading | Boost your good karma by leaving a tip |
| Tip box line | Leave a £3 tip to help Becks cover the running costs and keep this app free for everyone. |
| Tip box button | Leave a £3 tip |
| Pill under the intro | Free, no ads. Leave a £3 tip |
| Timed card heading | I hope you’re finding this app useful |
| Timed card note | Hey there, I’m Becks. This app is free with no ads, so if you like it, a £3 tip helps Becks cover the running costs. |
| Card and Support section button | Treat Becks to a cup of tea |
| Timed card, first text button | I can’t afford it right now |
| Timed card, second text button | I’ve already donated |
| Read out after the first | Message hidden. |
| Read out after the second | Thank you. You won’t see this message again. |
| Support section heading | Psst, do you like this app? |
| Support section note | Hey there, I’m Becks. This app is free with no ads, so if you like it, a £3 tip helps me cover the running costs. |
| Read out after every link | (opens Ko-fi in a new tab) |
| Redirect page heading (suggested wording) | Taking you to Ko-fi. |
| Redirect page button (suggested wording) | Open Ko-fi |
<!-- kofi-wording:end -->

- Timed ask (inline card, never a pop-up, never steals focus), decided by the developer 10 Dec. Trigger: the 3rd completed action (a lesson, a session, a save) OR 15 minutes of active use in total across visits (page visible, counted by `startActiveTimer()`), whichever comes first. Show it only at a calm moment: the home page or a success screen. Never mid-task, in a quiz, during sign-in, or while an error or notice is open (there is no cookie bar). At most once per visit, at least 14 days between asks, max 5 shows ever, silent for 60 days after a Ko-fi click, never again once the user taps "I've already donated". Every app uses these same rules; no app-specific variants.
- Header link states (developer, 30 Dec): the tea pill and the menu tea link show a clear focus ring (GOV.UK yellow #ffdd00 with an ink underline) and a hover state that is visible without colour alone. Ko-fi never sits in the header bar itself (section 5.13).
- Feedback appears only in the Menu card and in the footer, never as a header item (section 5.13).
- Use the same photo of the developer across all apps in the Ko-fi section [KIT].
- Card buttons (developer, 9 Dec): "Treat Becks to a cup of tea" is a normal-size blue primary button (full width was too big). "I can't afford it right now" and "I've already donated" are plain underlined links, not buttons (developer, 15 Dec).
- Long buttons (developer, 30 Dec): the label and icon are centred in the button. This is the one exception to the no-centred-text rule (section 3.3).
- The card takes each app's own colours and fonts, not a shared look (kit PR 15). The the developer’s photo is round, with the whole head inside the frame.
- The footer Ko-fi box text is the same size as body text (Mauritian PR 89).
- Every Ko-fi link (card button, Support section button, footer link) opens in a new tab and carries the visible ↗ icon plus hidden " (opens Ko-fi in a new tab)" text, as in section 5.2.
- Where each piece lives, per app (checked 10 Dec after the merge of the Ko-fi changes): footer line on every page in all five apps; static Support section on Account in every app (every app have no Account page, so no section); timed card on the home page (every app), home and lesson pass screen (sports massage), the Done screen (Shrunken). afterd has no Ko-fi at all.
- Local storage only; nothing sent anywhere.

Rule (developer, 9 Dec): the support box (Ko-fi card, `components/SupportCard.tsx`) stacks in one column on every screen size, phone and desktop. It never sits in side-by-side columns.
- Order, top to bottom: photo and heading, then the calm message, then the buttons under the message (the tea button, "I can't afford it right now", "I've already donated"). No inline thank-you or status message inside the card (decided 10 Dec); feedback has its own page.
- The tea button and the two links sit in a row that wraps. Each keeps 48px minimum height and the link underline offset from section 5.2.
- The box re-flows at 320px wide and at 200% zoom without horizontal scrolling. Check both before merging.
- Apps that have a side-by-side Ko-fi box must change to this layout (see the list in the PR that added this section).

Conversion update (15 Dec 2026, from the Opus research thread; evidence is medium unless stated, the ☕ on the button is a guess):
- Click counting: every Ko-fi link points at a tiny page in the app, `/tip/card`, `/tip/footer`, `/tip/pill` or `/tip/support` (`lib/kofi.ts`: `tipPath`, `tipSpotFromPath`; page: `components/TipRedirect.tsx`). The page waits 600 ms, then forwards to `ko-fi.com/afterdarkdesigns?ref=<spot>`. Cloudflare Web Analytics counts each path as a page view, so each spot's clicks show per path, with no cookies and no custom events. Compare with tips in Ko-fi each month. Ko-fi is web only: no `/tip` pages in an Android build.
- Card views (Claude, 31 Dec 2026, suggested; the developer to approve): each time the timed card is shown, `countCardView()` (`lib/kofi.ts`, called from `components/SupportCard.tsx`) makes one page view at `/shown/card`. It pushes that path with `history.pushState`, which Cloudflare counts as a single-page route change, then puts the address back as it was. No personal data, no cookies. Compare clicks on `/tip/card` with views on `/shown/card` (clicks per 100 views). The address goes back via `replaceState`, so the browser history gets one extra entry with the same address. Ko-fi is web only.
- Every tip button is a primary action, so every one is filled, never outlined (developer, 30 Dec). The footer button takes the colour of its wavy lines; the pill under the intro, the card and the Support section take the app's button colour (`--kofi-fill`). Ghost buttons draw less attention (NN/g).
- Smaller card on phones: 48px photo, tight heading and body, buttons in a wrapping row. 64px photo from 600px.
- Prefer a success screen, right after a win, over the home page (gifts fell 30 per cent when the ask came a month later, PNAS 2018). The home page stays allowed, as the developer decided on 10 Dec. On desktop it sits in the main column, never a sidebar.
- Footer box is slimmer: tighter padding. Every Ko-fi button has the ☕, the footer one included (developer, 30 Dec). The footer, the pill and the Support section stay, but no new always-on spots.
- Card wording is the developer’s. Wording for the redirect page ("Taking you to Ko-fi.", "Open Ko-fi") is a suggestion until the developer approves it.

- **Optimising Ko-fi: what to measure** (suggestion, Claude 1 Jan 2027; the developer to approve)
- Optimise one thing at a time: where the ask appears, what it says, or when it shows. Change one, wait for a full month, then compare.
- Three numbers, all without cookies: card views (`/shown/card` in Cloudflare Web Analytics), clicks per spot (`/tip/<spot>`, for example `/tip/card`), and tips received (Ko-fi's own dashboard, once a month).
- Clicks per 100 views = clicks on `/tip/card` divided by views of `/shown/card`, times 100. This shows whether the card's wording and timing work. It does not show money.
- Tips per click = tips in Ko-fi that month divided by clicks that month. Ko-fi may count a tip made later or in another currency, so compare months, not single days.
- Worked example (made-up numbers): in one month the card is shown 1,200 times (`/shown/card`) and 18 people click its button (`/tip/card`). That is 1.5 clicks per 100 views. Ko-fi shows 2 tips that month, so 2 in 18 clicks became a tip. Next month, compare the same two numbers and keep the same wording, so the change is clear.
- Compare only months with the same wording and placement. Note every change with its date, so the numbers stay readable.
- Kept to the apps' privacy rules: the counts are totals per path only. Nothing is linked to a person.


### 5.11 Screenshot tour: arrows and dots
Rule (developer, 9 Dec): in a screenshot tour, the Previous and Next arrows sit over the bottom third of the screenshot, not in a bar below it, so they take no extra space.
- Arrows: rounded, semi-opaque dark backing (about 70 per cent opacity) with a light arrow. Each arrow is an icon-only button of at least 48px, with an aria-label ("Previous screenshot", "Next screenshot") and a visible tooltip on hover and focus, the route section 3.7 allows. Use a focus ring that meets section 3.1 and hide the arrow at the ends of the set rather than wrapping. Never disable it (section 5.1).
- Dots: at least 16px across, with a clear outline in the current colour, so the current screenshot is shown by fill and not by colour alone. Each dot is a button of at least 44px target size with a label such as "Screenshot 2 of 4", and the current one carries `aria-current`.
- Reduced motion: no sliding animation. Change screenshots without motion.
- Check with axe-core (AAA tags) before merging, as in section 7.6.
- The viewer keeps one fixed width (up to 44rem) on every slide, so the arrows and dots never move (afterd PR 56).

- Every drag has a button (WCAG 2.2, 2.5.7 Dragging Movements): any swipe or drag, such as this tour, has a visible button that does the same thing. Apply this to every new control. (Borrowed idea 4, 11.7.)

### 5.12 Empty states (IBM Carbon, read 10 Dec 2026)
- An empty state has a short title phrased positively, a line of body copy and one clear action. An image is optional and non-interactive, and is left out in small spaces.
- The body copy says why the space is empty, what to do next and the benefit of doing it.
- Always give a path forward, so nobody reaches a dead end. One primary action, with an optional link for more help. Where several empty states show at once, use a link style instead of several primary buttons.
- Tone: minimal, direct and plain. Never joke at an error or a problem.
- Cases: first use with nothing added yet, no search results, and a problem that needs a fix (permission, offline, unsupported).
- Kit difference: section 6.1 says to hide empty secondary sections until they have content. Keep that. Use an empty state only where the screen is the main task and would otherwise be blank.
- Wording: Claude may suggest it, marked "Suggested wording"; the developer rewrites or approves it (section 1). Until then, mark it "[copy from the developer]".

### 5.13 Header, menu and tab bar (the developer approved 15 Dec 2026; every app and the kit; not afterd)
- Components: `components/AppHeader.tsx` (header, menu card, `NavIcon`), `TabBar` (same file), icons in `lib/navIcons.ts`, styles in `kit.css`. Each app sets only `--kit-g1` and `--kit-g2`; white text must reach 7:1 on both (sports massage #34379c to #005f79, Cello #1f4e9c to #0a1f44, Mauritian #3012AB to #1d5563, Shrunken #970c64 to #5c0a3f). Fonts and menu colours may follow the app (Mauritian is dark with Montserrat).
- Role: one `header` per page, a banner landmark after the skip link and before `main`. It never holds a second `h1`.
- Slim bar, 64px minimum: logo (decoration only, `alt=""`) and app name on the left as the home link, a white pill Menu button on the right. No large header. The large logo stays on the home page only, in the page content.
- Menu: an Airbnb-style white card (dark in a dark app) that opens under the button. The button says "Menu" or "Close" and sets `aria-expanded`; Escape and a click outside close it and return focus to the button. Items are 48px tall with an icon: Feedback, Install app (only when the browser can install the app), Privacy, plus Tips (Cello) and Terms (Shrunken). Feedback is also in the footer ("Feedback · Privacy").
- Tabs: at most five, icon plus a 1rem label. Phones: a fixed gradient bar at the bottom (same gradient as the header). The current tab has a dark overlay (rgba(0,0,0,.3)), an underline and `aria-current="page"`, so it is never shown by colour alone. From 900px the tabs sit inline in the top bar and the bottom bar is hidden (at 768px the labels overflow sideways, measured 15 Dec 2026). Under 360px, or at 200% zoom, the tabs fold into the Menu card. Add the class `kit-has-tabs` to `body` so content clears the bar. An app with no tabs (Shrunken) has the Menu only.
- Links and text on a gradient bar (developer, 30 Dec): every link in the header, tab bar and menu is checked in every state (resting, hover, active, focus, visited, current tab) on its real background, at the lightest and darkest end of the gradient, and each must reach 7:1 (AAA). Colour is set for each state in the kit CSS (`a.kit-brand:is(:link,:visited,:hover,:active,:focus-visible)` and so on), because an app's own `a:hover` or `a:visited` rule is more specific than `.kit-brand` and silently turned the Cello name navy on blue. Never use the page link colour on a gradient. Check with Playwright: force each state with `CSS.forcePseudoState`, read the computed colour, and compute the ratio against both gradient ends.
- Logo (developer, 30 Dec 2026): one standard for every app. The image is 40px square (`width` and `height` 40), a circle (`border-radius:50%`), `flex:none` so it never squashes, `object-fit:contain`, `alt=""`. Pass the app's maskable icon (`icon-maskable-512.png`) as `logoSrc`, never the plain icon, because the maskable art already keeps the 10% safe-zone space and so is never clipped by the circle. A logo that is dark on the bar gets a 2px white ring (`--kit-logo-ring:2px`, Cello). A transparent white mark (sports massage) is the one exception: same 40px box, no circle. Check at 390, 768 and 1280px that no edge of the art touches the circle.
- Section tops: a card's decorative 8px top band uses the header gradient mixed 55% with white (`color-mix(in srgb, var(--kit-g1) 55%, #fff)`), not the yellow-to-pink band.
- Ko-fi: not in the bar. The tea pill sits under the first intro text (section 5.10) and the footer box stays. The developer (15 Dec) also wants a teal-outlined tea link at the foot of the Menu card (`tip` prop, web only, never in an Android build). The bar never shows the Ko-fi pill.
- Wording is a suggestion until the developer approves it: Menu, Close, Install app, Feedback, Privacy.
- Sticky bar: a sticky bar needs a matching top offset on anything pinned below it (the Cello player bar).
- Checked with axe-core (WCAG 2.2 AAA) at 320, 412 and 1280px.
- Never in the bar: streaks, counters, timers, reminders, badges, promotional banners or guilt wording (section 6.3). Login and sync status is shown in words, in the account page.

### 5.14 Favourites (approved by the developer 15 Dec 2026, from sports massage PR 86)
- When to use: a learning or reference app where people want to keep lessons, sections or items to come back to. Not for settings, and not for anything with a streak or a reminder (section 15).
- Control: a heart-only toggle, `FavouriteToggle` (`components/FavouriteToggle.tsx`). Filled heart when saved, outlined when not. No visible word, because the developer chose a heart on its own. Accessible name "Favourite, <label>" and state in `aria-pressed`. This overrides the icon-only rule in sections 3.7 and 5.1 for this one control only. It is 44px square, with plum (#6B2D5C, 9.7:1 on white) for the filled heart.
- Removing: tapping a filled heart empties it and the item leaves the Favourites list straight away. On the Favourites page, a calm status line ("Removed. Undo" [copy from the developer]) stays until the next action, with no timer, so a slip is easy to put right.
- Storage: `lib/favourites.ts`. On this device under a key the app names (for example `sm:favourites`). Items are ids, kept in the order saved, with duplicates and junk dropped. A broken saved value gives an empty list.
- Sign-in sync: signed-in people also sync to `users/{uid}/data/favourites` (the `users/{uid}/**` rule already allows it). On sign-in, `mergeFavourites` joins the device and account lists so nothing is lost, then both are saved. Apps add their own remote adapter. Until it is built, the favourites stay on the device and the app says so.
- Page: a Favourites page reached from a link at the top of the lesson or content list (not a tab, to keep the bottom bar to five). It lists saved items with the heart beside each one. Empty state: one line saying how to save, no button.
- Suggested wording (the developer rewrites or approves before it ships, section 1): page heading "Favourites"; intro "Lessons and sections you've saved. Saved on this device."; empty state "Nothing saved yet. Tap the heart on any lesson or section."
- Tests: `tests/favourites.test.ts` covers toggling, cleaning, merging, storage and the sync path.

### 5.15 Standard shared pieces (15 Dec 2026; every app and the kit; not afterd)
One wording and one layout for each piece below. The strings live in `lib/standard.ts`. Every wording marked "suggestion" is Claude's proposal until the developer approves or rewrites it.
- Footer: Ko-fi box (section 5.10), then, as section 5.10 orders it, Feedback on its own line, the Footer heading with the faded credits, and then Privacy and Contact (Contact only when a contact address is set). The label is "Privacy", never "Privacy notice". Terms ("Rules of use") only where a licence needs it (Shrunken). Then the iOS hint, then app credits. `components/Footer.tsx`; apps pass credits as children. App-only lines (a dedication, music credit, licence text) go below, never between the links. Everything below Feedback (credits, Privacy, Contact, Terms, iOS hint, licence and source line, app-only lines) sits inside the one "Footer" fold with its Show more chevron. Nothing may sit between the fold and the bottom of the card, and nothing outside the card (developer, 30 Dec 2026).
- iOS hint (developer, 15 Dec, yes): every app shows "On iPhone, tap Share then Add to Home Screen to install" in the footer on iOS. The "Install app" button shows only where the browser can install, and sits in the menu.
- Privacy link: in the footer and in the menu in every app, label "Privacy", path `/privacy`. Also on the Account page where the app has one.
- Delete account: `components/DeleteAccount.tsx` in every app with sign-in. Button "Delete my account", heading "Delete your account", warning "This cannot be undone.", type "delete", then a fresh identity check. A public page at `/delete-account` (needed for the Play Store data safety form) lists the steps and what is removed. Shrunken has no accounts, so neither.
- Sign-in buttons: "Continue with Google", "Sign in", "Create account", "Sign out". Never "Sign in with Google". Shrunken alone adds "Email link".
- Feedback guest line: "Please sign in to send a message, so we know who to thank or reply to." (suggestion; "we" is allowed on the feedback form, section 4.1).
- Not found: title "Page not found", "That page doesn’t exist, or it has moved.", one button "Go to the home page" (suggestion). `components/NotFound.tsx`.
- Offline: title "You’re offline", "This page needs a connection. Pages you’ve already opened still work.", button "Try again" (suggestion). `components/OfflineNotice.tsx`.
- Empty states: `components/EmptyState.tsx`, rules in section 5.12.
- Page titles: "Page: App name" with a colon (`pageTitle()`, the developer 15 Dec, section 4.4), one unique title per page.
- Service worker version: stamped at build time by `scripts/stamp-sw.mjs`, never typed by hand. The template `public/sw.js` uses `__BUILD_VERSION__`.
- Save your progress (the developer asked 15 Dec): one inline card, `components/SavePrompt.tsx`, never a banner. Heading "Save your progress", "Your progress is only on this device. Create a free account to keep it safe and use it on all your devices.", button "Create an account", link-style "Not now" (hides it for the visit). Shown to signed-out people who have started, on the home and progress screens. The Account page says "You do not need an account to learn. Sign in to keep your progress safe and use it on all your devices.", with the link "Sign in or create an account" elsewhere. Say "account", never "login" or "profile". Toggle labels: "I’m new here, create an account" and "I already have an account". Apps with nothing to save (Shrunken) show none of this. Suggested wording for the developer to approve.
- Cookie notice: none. Analytics is cookieless (section 6.6).

### 5.16 Striped rows, tables and the time column (asked for by the developer, 15 Dec 2026; wording to approve, kit and all four apps)
- Use striped rows for every list or table of rows: lessons, pieces, progress, results, settings lists. Classes in `components/kit.css`: `.kit-stripes` (list), `.kit-stripe-row` (grid row), `.kit-table` inside `.kit-table-wrap` (real table).
- Stripes: every second row gets `--kit-stripe`, which defaults to a warm peach wash `#fbeee6`, the complement of the teal and blue palettes, not grey. Each app sets its own stripe colour, and every row must still pass 7:1 with ink text. Each row keeps its top line, so stripes are never the only cue.
- Row order: title, time, then any heart or action. Time and status sit in their own right-aligned column (`.kit-time`): tabular figures, so the column lines up down the page. Format: "10 minutes · Not started". Title left, any heart or action far right, 44px minimum targets.
- Phones: under 480px the time moves onto a second line under the title, left aligned, with the same wording. Nothing overflows at 320px, and text stays at 1rem.
- Tables: numbers use `.kit-num` (right aligned). Wrap wide tables in `.kit-table-wrap` so they scroll sideways, never the page.
- Axe AAA is checked at 320, 412 and 1280 before a PR ships.

### 5.29 Sizing and states: gap check (suggestions, 30 Dec 2026, for the developer to approve)
Checked against GOV.UK, Backpack, IBM Carbon, Atlassian, Airbnb and WCAG 2.2 AAA. Each line is a suggestion until the developer approves it.
- Field width follows the length of the answer, not the column (GOV.UK, "input width"). A postcode or a short code gets a short field; a name or email gets a full one. Source: GOV.UK Design System, text input.
- Focus ring: at least 3px, at least 3:1 against both the field and the page, and enclosing the control (WCAG 2.4.13 Focus Appearance, AAA). Source: WCAG 2.2.
- Text spacing: the page still reads and works with line height 1.5, paragraph spacing 2em, letter spacing 0.12em and word spacing 0.16em (WCAG 1.4.12). Source: WCAG 2.2.
- Spacing between tappable items is at least 8px, so two 44px targets never touch (Atlassian and WCAG 2.5.8 spacing). Source: WCAG 2.2.
- Empty and loading states: say what is happening in words, and show progress rather than a spinner alone (IBM Carbon, loading). Source: IBM Carbon, loading.

### 5.17 On/off switch (from Mauritian Creole `Switch`; the developer approved in that app, suggested as the kit standard)
- Use for a setting that is on or off and takes effect at once (show phonetic spelling, show English). Use a checkbox only inside a form that has a Save button.
- One `<button type="button" role="switch" aria-checked>`. Label on the left, then the state in words ("On" or "Off") and a sliding track on the right, so state is never colour alone (section 3.7). The whole row is the target, 56px tall, 2px edge, 8px grid.
- Fixed label text: never reword a switch when its state changes ("Phonetic spelling" stays "Phonetic spelling").
- In an app that is not in English, pass `onText` and `offText` with the translated words for On and Off (for example Mauritian Creole). The defaults are "On" and "Off".
- Optional hint line under the label, 1rem. Optional round icon on the left (section 5.18).
- The track is the one round shape in the app besides icon discs, so it keeps its rounded ends (section 8). Everything else follows the 8px radius.
- Settings made with switches stay on the device and are set up in one place (section 6.3). A page-wide switch group has a `role="group"` and a label, for example "Show on every card".
- Shared: `components/Switch.tsx` and `components/controls.css` (bundle `controls`, section 7.10). Example: `<Switch label="Phonetic spelling" checked={on} onChange={setOn} />`. Never reword the label. Do not copy the old Mauritian `Switch`; apps use the shared one.

### 5.18 Show and hide a single item, round-icon toggle [APP: Mauritian Creole]
- A text link with a round icon on the left (ear for phonetics, UK flag for English, French flag for origin). `aria-expanded`, `aria-controls`, 44px minimum height.
- While the item is hidden the icon is dimmed and struck through, and the name is not reworded. The page-wide version is the switch in section 5.17.
- The round icon discs are the only other round shape allowed beside the switch track.

### 5.19 Sign-in form
Source: Mauritian `SignInForm`, every app sign-in. One layout in every app.
- Plain GOV.UK form: visible labels, an error summary at the top that takes focus, each message tied to its field with `aria-describedby` and `aria-invalid` (section 5.3), messages in the form "Enter your email address." and "Enter an email address in the correct format, like name@example.com." (GOV.UK).
- Order: Continue with Google, then email and password (`PasswordField`), then the primary button, then "I've forgotten my password" as a link. A two-way toggle switches the same form between sign in and create account (labels in section 5.15).
- Create account asks only for email and password. Password minimum is 10 characters (section 5.3). Never ask for the same thing twice.
- Email link sign-in is offered only where the app has it (every app). When someone opens the emailed link on another device it asks for the email address again, then finishes.
- After sign-in, go to the home page and keep the person's place. Do not show a success message.
- While working: one status line, "Checking, please wait." in `aria-live`, and ignore extra taps (section 5.1). Never `disabled`.
- Where Firebase keys are missing, the form says so in words instead of failing silently (section 7.9).

- Error summary at the top of a form (GOV.UK Design System, error summary): when submit fails, list every problem above the form, each linked to its field, and move focus to that summary. (Borrowed idea 1, 11.7.)

### 5.20 Account page
- Order: who you are signed in as, name and password (only for email accounts), sync status (section 5.21), install and offline (section 5.22), share the app (section 5.23), the Ko-fi Support section (section 5.10), About, Sign out, then Delete your account last (section 5.15). Each is its own `h2` section, with the fold pattern (section 5.7) when long.
- Guests see "You do not need an account to learn" and the save prompt line (section 5.15).
- Change name and change password each have their own small form with the same field rules as section 5.3. Success is a status line (section 5.4).
- Sign out is one button. Delete is a separate section with the typed "delete" check (section 6.3). They never sit side by side.

### 5.21 Sync status
- A short panel on the Account page, `role="status"`, with an icon (cloud off, cloud done, cloud sync) beside the heading "Sync" and a plain sentence for each state. The icon is decoration; the sentence carries the meaning.
- States: device only, signed in and waiting, synced, failed. Failed never alarms: "Not synced. Progress is safe on this device, and will try again on your next save." No red badge, no count.
- Suggested wording from Mauritian Creole: "Progress is saved on this device only. Sign in to keep a copy online." and "Synced. Your progress is also saved online."

### 5.22 Install and offline panel; update banner
- Update banner (`UpdateBanner`): `role="status"`, "A new version of <App> is ready" and an "Update now" button. It only appears while the app is open; a version that arrives at the start of a visit is applied without it (section 7.4). It sits at the top of the content under the header, one at a time, with no timer.
- Install button (`InstallButton`): a normal button, "Install app", shown only when the browser can install the app. It lives in the Menu (section 5.13) and on the Account page panel. A second tap must not throw an error.
- iOS: no install button exists, so the footer hint stands (section 5.15).
- Install panel (Mauritian `InstallPanel`): says whether the app is installed, whether lessons are saved for offline use, and whether the device is online now, each in a sentence.
- Offline page and notice: section 5.15. Claim "works offline" only for what was tested (section 7.4).

### 5.23 Share this app
- One button, "Share this app", with a share icon on the left. It uses the device's share sheet where there is one, otherwise it copies the link and says "Link copied. Paste it into a message." in a `role="status"` line. If copying fails it shows the link as text. Never shares anything but the app's address.
- Lives on the Account page. Not in the header or footer (the developer keeps those short).

### 5.24 Report a fact or word
- Learning apps with content a person can check: "Report this fact" (sports massage `ReportFact`) or "Report this word" (Mauritian `ReportWord`). A link-style button under the content that opens a small fold (section 5.7): a short list of issues (radio group), an optional note, and a Send button.
- Sent through the feedback form path as "Something to fix", with the lesson and section or the word in the message, so the note reaches the developer or the teacher check. Sign-in required (section 6.4); guests see the standard sign-in line (section 5.15).
- Busy taps are ignored, never `disabled`. Success is "Thanks, it has been sent." in a status line [copy from the developer]; a failure says what to do next (section 5.4).
- Suggested issue list for facts: "The fact looks wrong", "It's hard to understand", "Something else". For words: "Meaning", "Pronunciation", "French or origin", "Audio", "Something else".

- Check your answers before sending (GOV.UK Design System, check answers): before a report or feedback is sent, show a short summary of what will go, with a change link for each line. Suggested for the feedback form, the developer to approve. (Borrowed idea 2, 11.7.)

### 5.25 Permission notice (from Cello `PermissionNotice`)
- Shared: `components/PermissionNotice.tsx` (bundle `controls`). Shown only when the browser has blocked a permission the app needs (microphone for the tuner). One `section` with a heading, a line on what does not work, what still works, and a button to try again.
- If trying again does nothing, it explains how to turn it on in the browser's site settings. A "Hide this message" link remembers the choice on the device (section 5.5).
- Never relies on colour. Never asks again on a timer.

### 5.26 Teacher note [APP: sports massage]
- A button on every page for superusers only (section 6.3). It opens a short form that records the page, the lesson and the text (up to 2,000 characters) and sends it to the teacher check. Uses the kit's success and failure messages (section 5.4). Not visible to learners.

### 5.27 Quiz and drill screens (rules are in section 10)
- Multiple choice: large buttons, one per option, 64px tall, in a `role="group"` with the label "Choose your answer". After a pick, every option keeps its words and gains a tick or cross with words ("Right" or "Not quite"), the right answer is marked, and the reason is one line. Use `aria-disabled` after answering (not `disabled`), so keyboard focus is not lost.
- Progress line above the question: "Question 3 of 8" in an `aria-live` region.
- Self-marked items (say it aloud, then reveal the model, then "I got it" or "Not yet", as Mauritian `SelfMark`): the answer is revealed by a button, never automatically. These are never counted as a test score unless the developer says so.
- Score bar fixed to the bottom, with the pass mark and a link on (section 6.5). End of round: the pattern of mistakes, then choices (revise, test again, back to lessons).

### 5.30 Printing lessons (sports massage pilot, PR 143, approved by the developer 30 Dec 2026)
- Learning apps with lesson text may offer printing. Each lesson page has a content-width "Print this lesson" button (8px radius, 44px target). Wording is a suggestion for the developer to rewrite or approve.
- Print styles hide the chrome (header, tab bar, footer, Ko-fi box, menu, feedback, favourite and report controls) and show black on white at 12pt, with the page title and a credit line. No page break inside headings, figures or cards.
- Quizzes print questions only. Results, right and wrong marks and the answer key never print.
- A Settings section "Print or save lessons" lists modules and lessons with tick boxes, Select all and Clear all, then Print selected lessons. "Save as PDF" in the print window makes the file. Browser print only, so it works offline.

### 5.28 Superusers page [APP: sports massage, mauritian]
- Kit `Superusers` (`components/Superusers.tsx`), page `/superusers`, title "Superusers: App name". Only for apps that have superusers (section 6.3); cello and shrunken don't.
- Owner only. The owner is one superuser whose `superusers/{uid}` document has `owner = true`, set by the developer by hand in the console, once. The app can never set it. Anyone else who opens the page sees "This page is for the app's owner only". Link "Manage superusers" appears on the Account page for the owner only.
- Lists everyone who has signed in (email and name, from `profiles/{uid}`, which each person writes for themselves on sign-in). One card per person with a button: "Make NAME a superuser" (primary) or "Remove NAME as a superuser". The button names the person, never greyed out, status line (`role="status"`) says what happened. Uses the kit's failure wording (section 5.4).
- Rules (`templates/firestore.rules`): only an owner can create, update or delete another person's superuser document, never their own, and only with the keys `role`, `addedBy`, `createdAt`. Role checks in the app only hide things; the rules enforce them.
- The privacy page says the app keeps each signed-in person's email and name for this list, and delete account removes it.

### 5.31 How much there is (scale counts; sports massage PR 144 merged, Creole and Cello drafts; wording to approve)
- Learning apps show how much there is on the Lessons or home page: one card titled "How much there is", then one plain sentence with the totals, then per-section counts where a section has its own page.
- Every number is computed from the app's own data (lessons, words, pieces, questions), never typed by hand, so it stays right when content changes. Each app uses its own nouns: sports massage "sections, lessons and check questions", Mauritian Creole "levels, words and phrasebook phrases", Cello "positions, lessons and pieces".
- Per-section lines use the same rule: "4 levels · 60 words", "6 lessons · 24 check questions". Singular for one ("1 lesson").
- Counts sit in the card's body text, never as the only cue, and they are plain numbers in the page text, so screen readers read them in order.
- Wording is a suggestion for the developer to rewrite or approve.

### 5.32 Icon tiles and the folded corner (developer, 31 Dec 2026, from Mauritian Creole; suggested wording, the developer to approve)
- Use for a set of places to go: levels, modules or guide topics. The pattern is Skyscanner's: a solid tile with an icon at the top left and the name at the bottom left. No photo, no description, no button inside. The whole tile is one link.
- CSS: `.kit-tiles` on the list, `.kit-tile` on the link (`kit.css`). Two across on phones, three from 640px, then `--kit-tiles` across from 900px (5 unless the app sets it). A grid, never a row to swipe sideways. At least 144px tall, 12px corners, 16px padding (24px at the bottom, so there is room for the progress bar).
- Icons match what the item teaches or holds (section 3.7), for example a basket for "Market and food" and theatre masks for "Jokes and timing". The name is always there in words, so the icon is decoration (`aria-hidden`).
- A small line above the name gives the number. Show a status only once there is one ("Level 1 · 99%"). Never repeat "Ready" on every tile.
- Progress: a started tile has a slim bar along the bottom (`.kit-tile-bar`), full when the level is completed. A tile not started has no bar. The figure or "Completed" is always there in words too, so the bar is decoration (`aria-hidden`).
- Nothing hangs under a single tile, because it pushes the row out of line. Extra links, such as a checkpoint test, go below the whole grid.
- Colour: one colour from the app's palette that gets a step darker with each tile, so the set reads as a path. White text stays at 7:1 or better on every tile; the lightest one is the one to check. Mauritian Creole runs from #6E3AA8 (7.4:1) at Level 1 to #250D3F (17.4:1) at Level 18. The app sets `--kit-tile` on each tile.
- Folded corner: the tile the person is on now has a turned-down page corner, top right, and no other tile has it. Set `aria-current="true"` on the link and the CSS draws it, so screen readers hear it as the current one too. The fold is a shape, so it doesn't rely on colour. It is drawn on top of the tile, not cut out with `clip-path`, which would also cut the focus ring.
- The fold looks like paper, not a flat triangle (developer, 1 Jan 2027): the flap curls, with a light band across it and a soft shadow on the tile. The page colour (`--kit-bg`) shows behind it, and the flap is a pale tint of the tile colour (`--kit-tile-flap`). It moves as the person moves on. Someone new sees it on the first tile.
- Forced colours: the tile keeps a real border, and the flap uses the system text colour.

## 6. Patterns

### 6.1 Screen layout
- Uncluttered screens: one clear task and one primary action per screen, one `h1`, back link on deeper pages, unique page titles.
- Quick defaults and "jump back in": one tap starts the common action; options sit behind a fold ("Change what or how", GOV.UK Details pattern); remember the last choice on the device. Never make the user choose before doing.
- Declutter: hide empty sections until they have content, never show the same navigation twice, merge duplicate stats, fold long pages into tap-to-open sections (section 5.7).
- Header is a banner landmark; on-off switches show their state in words, label on the left.
- Back always works: every screen, and every step that feels like a page, has its own address, so the browser and Android back button go one step back. Going back restores the scroll position.
- Autofocus: never on page load. Only a dialog moves focus, to its first control or to the safe choice.
- On small screens (390px), the main content and its primary control sit near the top, visible without scrolling. Secondary settings go in a closed fold (Cello, 15 Dec 2026).
- Pinned module or section heading (learning apps, the developer 30 Dec 2026): when a module or position is long, its heading sticks under the header while its levels or strings scroll, so the learner always knows where they are. While pinned, the heading collapses to its name only: the count and the chevron hide until it is no longer pinned. Measure the real header height at runtime, so the heading clears it at 320px, 390px and 1280px. every app (where there is a module or position list) follow this rule. every app do not have this pattern.
- Header, menu and tab bar follow section 5.13. External links that open a new tab carry a visible external-link icon (rule in section 5.2).

### 6.2 Calm design
- No streaks, nudges, reminders, push notifications or guilt wording, ever, in any app (decided 8 Dec). Show calm progress counts instead. Do not add the notifications permission. Cello's streak to be replaced with a plain count.

### 6.3 Account, login and settings
- Sign-in: Google, email and password, and email link (mauritian); not Apple. Friendly error messages ("Email address or password is incorrect").
- Guest first: progress saved in the browser, merged into the account on sign-in. Sync with Firestore.
- Account page: who you are signed in as, sign out, delete account [KIT, all apps with sign-in]. Delete flow: clear warning, type "delete" to confirm, fresh identity check (GDPR right to erasure). Kit `DeleteAccount` (section 5.15); page layout in section 5.20.
- Settings are global, kept per device, with sensible defaults in one place.
- One shared role, **superuser**, replaces admin and teacher. Only apps that need one have it (today: sports massage and mauritian; cello and shrunken have none). It is a document `superusers/{uid}` that the developer adds by hand in the Firebase console (Firestore, Start collection or Add document, Document ID = the person's user ID from Authentication). Rules deny all writes to it from the app, so nobody can promote themselves. Rules use `isSuperuser()` (`templates/firestore.rules`); no email address appears in the repo. Unlocks: feedback inbox and replies, teacher notes, report-a-fact review, user list and suspend, recording approvals. Contributor (mauritian recording) stays a separate, lower role. Turn on 2-step verification for the superuser's Google account.

### 6.4 Feedback form
- Two kinds: "Something to fix" and "Something nice". Optional screenshots in every app (decided 10 Dec): up to three, shrunk to JPEG by `lib/feedbackImages.ts` and stored on the message; `firestore.rules` allows at most three. Message limit 2,000 characters.
- Visible labels, error summary that takes focus, "Enter your feedback" style messages (GOV.UK).
- Where Feedback appears (developer, 30 Dec 2026): its own page, `/feedback/`, linked from the Menu card (section 5.13) and from the footer, on its own line (section 5.10). Never as a header item, never in the middle of the footer. The feedback form is part of the playbook, so it is listed in the public playbook page too (section 5.2 and Appendix E).
- Stored in Firestore. Sign-in required (decided 8 Dec, to stop bot spam). Guests see the intro and the standard sign-in line (section 5.15) with a Sign in button. Suggested wording (the developer to approve, section 4.1: "I" is never the developer): "Please sign in to send a message, so the developer knows who to thank or reply to". The sender's uid is attached and enforced by `firestore.rules`; replies show in the app (mauritian pattern).
- Tone [KIT]: "This app is built and maintained by one little human bean. If you spot a bug, tell us all about it and we will try to squish it. And if you have something nice to say, we love a compliment too." (Reworded 8 Dec: "me" and "I" never mean the developer; the developer allows "us" and "we" on the feedback form, section 4.1.) Shrunken instead links to GitHub issues [APP: open source].
- Shrunken [APP]: the form sits in a fold whose summary reads "Feedback" (developer, 14 Dec). Its other wording is the kit wording above, including the screenshot help ("Up to 3. We can’t take screen recordings yet, so a screenshot and a few words work best.") and the Sign in button for guests.

### 6.5 Learning apps (cello, mauritian, sports-massage)
- Pass mark 80%, never inflate scores. Answers show tick or cross plus words, never colour alone; feedback reveals the full answer; round summary names the mistake pattern; end-of-round choices.
- Never test anything not already taught (scaffolding). Mastery tracked with spaced repetition (section 6.7): sports massage uses FSRS; cello (custom schedule) and mauritian (Leitner boxes) are moving to it.
- Recommended order, nothing locked; a gentle inset when the user skips ahead.
- Save and resume the exact lesson position; show "In progress" percentage, held at 99% until truly done.
- Lesson marks (Cello, 30 Dec 2026; suggested wording, the developer to approve): every lesson in a list shows up to three small green pips. One filled pip means started, two mean played or worked all the way through, three mean done all the way through twice. The pips are filled or hollow, and a screen reader hears "Progress, 2 of 3", so colour is never the only signal. No key or explanation is shown (developer, 30 Dec: the bar is obvious). Forced-colours mode uses the text colour.
- Dropping back in (Cello, 30 Dec 2026): a "Continue where you left off" card sits at the top of the lessons list and on the dashboard. It goes to the lesson opened last (or the next unfinished one if that is done), and the list opens at that position. Hide it for a brand-new learner. When progress syncs, never let the marks go backwards: keep the most plays and any "started" from either copy.
- Let learners file away or mark "I already know this" so items stop coming up; long-break refresher; fade hints and markings as items are learnt (cello SRS plan).
- On a fail, the first button is Revise. Revision starts in one tap with a sensible length and can be extended.
- Wrong-answer review (Relearn): show the full card, the rule behind it, then a way to redo.
- "Report this fact" on every content card, sent through the feedback form (mauritian "Report this word"). Essential for anatomy.
- Prompt guests to create an account to keep their progress, once and gently. Show cloud sync status in settings.
- Locked or later items show a dimmed preview, never a blank.
- Module heading [KIT, suggestion from Mauritian Creole PRs 157 and 158, 30 Dec 2026, for the developer to approve]: a module heading is a solid band in the module's colour, with the name at 1.5rem. It sticks under the header while its levels scroll, so the learner always knows where they are (section 9, "Where the user is").
- Level card [KIT, same source]: one card per level, showing the level number, name, summary and status. Do not repeat the same words in a second card. Give each level space so it stands apart.
- Level tags are outlined in the module colour, with the level name beside them. Never reuse the module's solid black box for a level, so module and level never look the same (section 9, "Look-alike").
- Lists grouped by stage put ready items first in each group. A group with a ready item starts open, so the next step is never hidden (Cello, 15 Dec 2026).
- Show attempts or the count above the action button, in the same layout on every device (Cello, 15 Dec 2026).
- Review scheduling: FSRS, as set out in section 6.7. Older Leitner progress is converted on first read (sports massage PR 28).
- After a check, offer one retest button, "Take the test again": the questions missed, in a new wording where one exists, plus others from the same module, with answers shuffled (sports massage PRs 33 and 57).
- Score bar fixed to the bottom of a check, `role="status"`, with a link to the next part or back to the lessons (sports massage PR 57).
- The first use of each new term in a module is bold, shown as a highlight (sports massage PR 49).

### 6.6 Analytics and privacy
- Analytics is Cloudflare Web Analytics. It is cookieless: the beacon sets no cookies and stores nothing on the device. It counts page views without identifying anyone, so no consent banner is needed for analytics alone.
- Google Analytics is no longer used (decided 9 Dec 2026). Do not add GA4 or any other analytics that sets cookies without first adding a cookie banner. Rule: if any app adds GA or another cookie, that app needs a consent banner (the old cello wording, "Help make <App> better", is in git history on main) before it loads.
- Privacy wording must stay accurate: say the analytics is cookieless and does not store anything on the device. Do not say "anonymous" unless it is true of the whole app.
- Custom events are not recorded. Cloudflare counts page views only, so `trackEvent` calls are no-ops. Any event-level question (which lessons get used) needs a different plan, not a cookie.
- `lib/analytics.ts` adds the beacon once, only when the token is set. `trackEvent` and `trackPage` are no-ops kept so call sites stay unchanged.
- Repo variable: `VITE_CF_BEACON_TOKEN`, the token from the site's Cloudflare Web Analytics page. It is public, like the Firebase values.
- Privacy page: state the analytics as in `templates/docs/PRIVACY-TEMPLATE.md`. No "Change cookie settings" button in the footer.

#### Adding Cloudflare Web Analytics to a new app (the developer does this once per app)
1. Sign in at dash.cloudflare.com, then open "Analytics & Logs", then "Web Analytics". Click "Add a site".
2. Add the app's domain (for example `cello.afterdarkdesigns.co.uk`) and save. Button names here are from memory, so check them against the screen.
3. Copy the token: it is the long code shown in the JavaScript snippet, inside `data-cf-beacon='{"token": "..."}'`. Only the token is needed, not the whole snippet.
4. Give the token to Claude, or add it yourself on GitHub: open the app's repo, then Settings, "Secrets and variables", "Actions", "Variables" tab, "New repository variable". Name: VITE_CF_BEACON_TOKEN. Value: the token. Click "Add variable".
5. After the next deploy is live, visit the app, then in Cloudflare open "Web Analytics" for the site. Success: the page view shows within a few minutes.

- Replaced 9 Dec by Cloudflare Web Analytics (afterd PRs 55 and 57); kept for history: one shared `analytics.js` (consent bar, GA4 only after Accept, choice saved in `localStorage` key `analytics-choice`); each page loads it with `data-id`.
- Privacy page structure: who we are, what we collect, cookies and analytics, hosting, how long we keep things, we do not sell your information, your rights (with ICO link), changes, "Last updated" date. Use as the template for every app's `/privacy`.
- Firestore rules: deny by default, owner-only `users/{uid}`, shape and size checks, feedback is create-only with a whitelist of keys.
- Superuser identified only by a `superusers/{uid}` document added in the console (section 6.3); no email in the repo. After any rules change, the developer copies the file and publishes it in the console (give beginner steps).
- Privacy-first: process on the device where possible (shrunken never uploads files).
- Role checks in the app only hide links; `firestore.rules` is what enforces them. Best-effort writes (profiles, analytics) never block the learner.

### 6.7 Spaced repetition with FSRS
FSRS means Free Spaced Repetition Scheduler. It works out when a learner should see a question again, based on how well they remember it. Every learning app uses it (the developer decision 30, 16 Dec 2026). Sports massage is the reference build.

[KIT] What the apps do:
- Library: `ts-fsrs` (MIT, npm). It runs on the device, so review works offline and nothing about answers leaves the device.
- Shared helper: `lib/fsrs.ts` (grading, conversion of old progress, due check), with tests in `tests/fsrs.test.ts`. Apps copy it or import it from the kit. Mauritian Creole uses its own copy for now.
- Grading: a right answer is graded Good and a wrong one Again. Do not offer Hard or Easy buttons. The learner only answers.
- Default settings: `generatorParameters({ enable_fuzz: false })` with the library's default retention (0.9). Fuzz is off so dates are predictable and tests stay repeatable. Change retention only if the developer decides to.
- Card shape, one per question id, stored as epoch milliseconds: `state` (0 new, 1 learning, 2 review, 3 relearning), `due`, `last_review`, `stability`, `difficulty`, `elapsed_days`, `scheduled_days`, `learning_steps`, `reps`, `lapses`.
- Review queue: a question is due when it is still learning or relearning, or when it is in review and its `due` date has passed. Only questions already taught can enter the queue (section 6.5, scaffolding).
- Storage: guests keep cards in one localStorage key per app. Signed-in users keep them in Firestore under the user's own document (section 6.3). Keep the card shape the same in both places.
- Sign-in merge: for each question id, keep the card with the later `last_review`. If only one side has the card, keep it. Never drop a card silently.
- Migration: any older scheme (for example Leitner boxes) is converted on first read. Sports massage converts `{ box, due, missed }` to an FSRS review card in `migrateLegacyCard`. Keep that converter until no saved data needs it.
- Tests: check that Good moves `due` later than Again, that a converted card lands in the queue at the right time, and that only taught questions appear in the queue.

[KIT] What not to do:
- No streaks, "days in a row", "you are behind" or overdue counts. These break the calm rule in section 6.2.
- No push notifications or reminders for due reviews (decision 14).
- Show the queue as a plain count, for example "12 questions to revise", with text and not colour alone. No red badges.
- The Revise button is an option. It is never a warning.

Suggested wording (a suggestion for the developer to rewrite or approve): "Revise these questions" on the button, and "Nothing to revise right now." when the queue is empty.

### 6.8 Privacy page, contact and terms
- Every app has a public `/privacy` page, linked from the footer and the Menu as "Privacy" (section 5.15), and reachable without signing in. Start from `templates/docs/PRIVACY-TEMPLATE.md`. Sections, in this order: who we are, what we collect and why, cookies and local storage, who we share data with, feedback form, support (Ko-fi), how long we keep it, your rights (with the ICO link, ico.org.uk), changes with a "Last updated" date, and contact. Wording is a draft until the developer checks it (section 1).
- Say only what is true. Analytics is cookieless and stores nothing on the device (section 6.6); do not call it "anonymous" unless the whole app is. Name every outside service the app actually uses: Google Firebase (hosting, sign-in, database), Cloudflare Web Analytics, Ko-fi (only when someone follows the link), and any app-specific one (Google Drive in Shrunken).
- Contact: the address is the repo variable `VITE_CONTACT_EMAIL` (`NEXT_PUBLIC_PRIVACY_CONTACT` in Mauritian Creole). The privacy page and the delete-account page show it as a `mailto:` link. If it is empty the page says the owner will add it, so set it before launch (section 7.9). A "Contact" link in the footer appears only when the address is set (section 5.15).
- Terms ("Rules of use"): only Shrunken has them, because it is AGPL-licensed (decision 7). Page at `/terms/`, linked in the menu and footer.
- Public delete-account page: `/delete-account/`, no sign-in needed to read it, listing the steps in the app and what is removed, with the contact address for people who cannot sign in. The Google Play data safety form links to it (section 7.7). Written steps match the in-app flow (section 5.15).
- Update the privacy page in the same PR whenever the app starts to collect or share something new.

### 6.9 What is stored, and where
- On the device (local storage): progress and settings for guests, favourites, hidden notices, Ko-fi timing counters, and the saved password-manager entry if the person allows it. Nothing sent anywhere. Cleared when the person clears browser data.
- In Firebase (europe-west2, signed-in people only): `users/{uid}/**` holds progress, favourites and settings, readable and writable only by that person. `feedback` is create-only for signed-in people, readable by the sender and superusers (up to three screenshots and 2,000 characters). Deny everything else by default (`templates/firestore.rules`). Guest progress merges into the account on sign-in (section 6.3).
- Not stored: passwords (Firebase Authentication handles them), payment details (Ko-fi handles tips), audio from the tuner, files in Shrunken (processed on the device).
- Retention: account and progress data until the person deletes their account; feedback as long as needed to deal with it; page-view counts under Cloudflare's own retention.
- Delete account removes the `users/{uid}` data and the sign-in (section 5.15). Feedback already sent is kept unless the person asks by email.
- Rules changes: the developer publishes `firestore.rules` in the Firebase console, after Claude gives beginner steps (section 6.6).

### 6.10 Analytics in practice
- Cloudflare Web Analytics only (section 6.6): page views, no cookies, no consent banner, no custom events. Token in `VITE_CF_BEACON_TOKEN`; `lib/analytics.ts` loads the beacon only when the token is set.
- Click counting for Ko-fi: every Ko-fi link goes through `/tip/<spot>` (section 5.10), so Cloudflare shows clicks per spot (card, footer, pill, support, menu). Compare with real tips in Ko-fi each month. Not in Android builds.
- Google Analytics was used until 9 Dec 2026 and is gone. If an app ever needs it again, it first needs a consent banner and a privacy page change (section 6.6). The old cookie bar wording is in git history only (decisions 3 and 13 were replaced by decision 17).
- Check after every deploy: the app's site shows a page view in Cloudflare within a few minutes (section 7.9).

## 7. Setup and platform

### 7.1 New app setup order
1. Repo from the kit template. 2. Firebase project: enable Hosting, Authentication (Google + email/password; Apple deliberately not used), Firestore in europe-west2, publish `firestore.rules`. Set the Google sign-in public-facing name to the app's proper name (for example "Sports Massage Anatomy", never the default `project-<number>`), and the support email to `hello@afterdarkdesigns.co.uk` (never a personal address, because it shows on the Google sign-in screen; decided 8 Dec 2026). Firebase only offers the Google account's own addresses, so a plain alias won't appear. Use a Google Workspace Group for `hello@`, or keep the current address until then. 3. Domain and DNS (section 7.3). 4. Cloudflare Web Analytics site for the app (section 6.6), token saved as the `VITE_CF_BEACON_TOKEN` repo variable. 5. Repo secret and variables (section 7.2). 6. Manifest, icons (192, 512, maskable, apple-touch), screenshots. 7. Service worker. 8. Components: feedback, Ko-fi, footer, privacy page. 9. axe-core AAA check, Lighthouse, install test on Android and iOS. 10. Add `CLAUDE.md` pointing at this playbook.

### 7.2 Hosting and deployment
- Host on Firebase Hosting (free Spark plan). Nothing is hosted locally; a local run is for testing only.
- Deploy from GitHub Actions (cello's `deploy.yml` is the model): build and test on every push and PR; deploy live on push to `main`; temporary preview link (1 day) only on pull requests marked ready for review, not on drafts, to save Actions minutes. The preview is deleted when the PR closes. Deploy step is skipped with a notice until the secret and variables exist.
- Repo secret: `FIREBASE_SERVICE_ACCOUNT`. Repo variables: `FIREBASE_PROJECT_ID`, the four `*_FIREBASE_*` values, `VITE_CF_BEACON_TOKEN` (the app's Cloudflare Web Analytics token, section 6.6), Ko-fi URL, contact email. These identifiers are public, but keep `.env.local` out of git and give each app a `.env.example`.
- `firebase.json`: SPA rewrite to `index.html`; `Cache-Control: no-cache` on `/sw.js`, `/` and every `.html` page (so new deploys show straight away); a year's `immutable` cache on hashed JS, CSS and fonts. Static sites need `cleanUrls` (or `trailingSlash`) or pages 404.
- Manual `firebase deploy` is a local fallback only (a deploy script must ask for `y` first). Shrunken and cello already deploy from Actions; Mauritian Creole still deploys live by hand (Actions only makes a preview).
- Pull requests are created as drafts. Once a PR is marked ready for review, the workflow posts the preview link.

### 7.3 Domain and DNS
1. Firebase console > Hosting > Add custom domain: `<app>.afterdarkdesigns.co.uk`.
2. Copy the DNS records Firebase shows into the registrar's DNS page (registrar is IONOS: Domains > DNS). Wait for the SSL certificate (can take hours).
3. Add the domain under Authentication > Settings > Authorised domains, or sign-in fails.
4. If Google sign-in is used, also add it to the OAuth client's authorised JavaScript origins and any API key website restrictions (shrunken `HOSTING.md`).
5. Changes can take a few minutes to start working.

### 7.4 PWA and service worker
- Manifest with maskable icon, shortcuts, screenshots. Service worker caches shell and built assets; stamp the version string at build time in every app, never typed by hand (developer, 15 Dec). every app already do this; every app move to it the next time they are touched. "Install app" button, "Update now" banner when a new version waits.
- Offline: each app's `docs/HANDOVER.md` lists what works offline and what needs the network, tested with the network switched off. Claim "works offline" only for what was tested (section 7.7).
- Manifest `"orientation": "any"` (section 3.1).
- PWA wording: "A new version of <App> is ready. Update now"; "Install app" button; iOS add-to-home-screen hint.
- Heavy work runs in a Web Worker so the page never freezes.
- Permissions (microphone, files): when blocked, explain and offer a route to turn it on; notices never rely on colour.
- Service worker: pages are fetched from the network first (no HTTP cache), so a new deploy shows at once; built assets are cache first; `/__/` auth pages are never cached (template updated).
- The first install of the service worker never reloads the page: only an update the app asked for does (`lib/pwa.ts`, from sports massage).
- Updates reach the person without a manual cache clear. A new version waits in the background. When the app starts, a waiting version is applied straight away and the page reloads once, because nothing is in progress at that point. When the app is already open and a version arrives, the 'Update now' banner shows, and the app never reloads under the person's hands. Each time the app comes back to the front, it checks for a new version.
- Installed apps on Android: clearing the browser's cache does not clear an installed app's stored files. The one-off fix is to uninstall the app and install it again (or clear the site's storage in Chrome: Settings, Site settings, Storage, Clear data).
- A second tap on Install must not throw an error.

### 7.5 Page basics
- `lang="en-GB"`, canonical URL, favicon, `apple-touch-icon`, og image, `robots.txt`.
- Page titles (developer, 15 Dec): page first, then a colon, then the app name, on every page, home included: "Privacy: Shrunken Head PDF". Every page has its own title (WCAG 2.4.2). Use a colon in every app, never "–", "|" or "·". The "·" in section 4.4 is for headings inside the page, not the browser title.

### 7.6 Testing and quality
- CI gate: typecheck, tests, build on every PR. Never force-push.
- axe-core with wcag2a/aa/aaa, wcag21a/aa, wcag22aa and best-practice tags, at 390px and a wide screen, including modal, fold and signed-in states. Test at 320px (the same as 400% zoom), 412px and 1280px. Manual: keyboard-only run, focus never hidden under a bar, 200% and 400% zoom without sideways scroll, reduced motion, forced colours, screen-reader names for icon-only controls, AAA focus appearance.

- Full audit every 50 merged changes [KIT, suggested wording, for the developer to rewrite or approve]. Once every 50 merged changes in an app, run one full audit covering the checklist below, and log the results in that app's `docs/HANDOVER.md`.
- Audit, Clean UI: one primary button per screen, 8px radius on buttons, no centred text, no greyed-out buttons, no clipped headers, and the same spacing and page width as the rest of the app.
- Audit, Best practice: axe-core run at AAA with the tags in this section; no console errors; the service worker and update banner behave as in section 7.4.
- Audit, All links and functionality: every link in the header, menu, footer and content opens the right place; every button does what its label says; sign-in, sign-out and feedback work.
- Audit, User test: one person who has not seen the latest changes completes the main task with no help, and says what confused them.
- Audit, UAT (user acceptance test): the developer walks through the changes since the last audit on phone and desktop, and says "merge" or lists what to fix.
- Audit, Verification and validation: verification asks "did we build it right?" (tests, axe, link check). Validation asks "did we build the right thing?" (the user test and UAT). Both must pass before the next 50 changes start.

- One command checks a built app against this playbook (added 1 Jan 2027): `NODE_PATH=$(npm root -g) node scripts/audit.mjs <app>/dist <report folder>` from the kit. It runs axe with the 7:1 check switched on by name (axe leaves it off), and lists small text, small targets, covered or invisible focus, disabled buttons, centred text, images without sizes, titles and sideways scroll, with phone and desktop screenshots. Read the list with judgement: it does not know about the agreed exceptions.

### 7.7 Android and stores
- Capacitor wrapper is optional per app. Google Play needs public `/privacy/` and `/delete-account/` pages and a closed test (12 to 20 testers for 14 days).
- Ko-fi is web only, never inside the Android app (store payment rules).
- Android package name: the reverse of the web address, in lowercase, with full stops between the parts and no hyphens. Cello uses `co.uk.afterdarkdesigns.cello`.
- The package name is permanent once the first build is uploaded to Play, so settle it before the first upload. It must be unique on Play. The link to the website comes from `assetlinks.json`, not from the name.
- Store listings (Play Store search research, 14 Dec): research only, with no Play Console changes until the developer says so. Claude suggests the listing wording from checked facts; the developer rewrites or approves it (section 1).
- Store claims must be checked, or left out: no "works offline" until tested on a device; no file-size targets; no "sync" for progress kept only on the device; no awarding-body names, "accredited" or "certified" unless the developer confirms the status.
- Before a store title is used, search the store for it. Rename first if an existing app uses the same name (Mauritian Creole, 14 Dec).
- The Data safety answers must match the app's privacy page, and be rechecked when analytics changes.

- Digital Asset Links: the `assetlinks.json` file lets a trusted web activity open without a browser bar (Google Play, trusted web activity guidance). Needed before any Play Store build. (Borrowed idea 7, 11.7.)
- Data safety answer: the Play Console data safety form must match what the app stores (6.9), checked before any store submission. (Borrowed idea 8, 11.7.)

### 7.8 SEO and AI search (suggested wording, the developer to approve)
- Every public page has its own canonical URL, title, description, Open Graph tags (`og:title`, `og:description`, `og:url`, `og:image` at 1200×630) and Twitter card (`summary_large_image`).
- Add WebApplication structured data (`applicationCategory`, `inLanguage: en-GB`, `offers` at price 0 GBP, author After Dark Designs). Do not add ratings or reviews unless they are real.
- `public/robots.txt` allows crawling, adds a `User-agent: Google-Extended` allow rule (this controls Google's AI use, not Search ranking), blocks private routes such as `/admin/`, and points to the sitemap.
- `public/sitemap.xml` lists public pages only. Leave out sign-in-only, admin and private pages.
- `public/llms.txt` is a short plain-text summary for AI search tools: what the app does, its public pages, and what it does not do yet. Claim only what has been tested (for example, "works offline" only once tested offline).
- Client-rendered apps: add a `<noscript>` summary for crawlers that do not run JavaScript. Prerendering public pages is a bigger change; ask the developer before doing it.
- Copy in these tags is a suggestion for the developer to rewrite or approve.

SEO and GEO rules (developer, 1 Jan 2027: "optimising for seo and geo"). SEO is being found in Google. GEO is being quoted by AI search such as Gemini. Google says a page must be indexed and able to show a snippet to appear as a link in AI Overviews, so the same work serves both.
- Every topic a person might search for has its own address with a real path, never only a `#` address: Google does not treat `#/...` as separate pages.
- That page's words are in the HTML itself, before any JavaScript runs. Many AI crawlers do not run JavaScript. Use the `seo` bundle (section 7.11): the app's `scripts/seo.mjs` lists the pages and builds them from the app's own content, so nothing is written twice and nothing is invented.
- One question per page, answered in the first sentence, then the detail: a heading in the words people type ("2nd position on the cello"), a short answer, a table or list, sources.
- Titles are "Page: App name", under about 60 characters where possible, with the searched words first. Descriptions are at most 155 characters and different on every page.
- Numbers and claims in titles and descriptions (modules, lessons, pieces, "free", "no ads") are counted or checked against the code before each change. "Reviewed" means checked against a cited source, not by a teacher or native speaker, so never say a person has checked the content unless that is true.
- Every page in the sitemap has its own canonical address and is linked from another page.
- With `cleanUrls` or folder pages on Firebase, set `trailingSlash` to match the app's router, and test one address after the first deploy.
- Give each page one real next step and links to its neighbours. Where an app can answer common questions truthfully (cost, account, offline, where to start), use `faq()` from `seo-pages.mjs`, which writes the questions on the page and as FAQ structured data. An app in more than one language gives each language its own address, linked with `hreflang`.
- `llms.txt` is cheap and harmless, but no major search engine has said it uses it. The pages matter far more.
- Links from other sites matter too: an app nobody links to is slow to be found. Link each app from afterd's Apps page.
- Search Console (beginner steps, once per site):
  1. Open search.google.com/search-console and choose "Add property", then "URL prefix".
  2. Enter the live address and choose "Continue".
  3. Verify ownership with the method Search Console offers (DNS record or HTML file). Ask Claude for help if the step is unclear.
  4. Open "Sitemaps", type `sitemap.xml` and choose "Submit".
  5. Check that the sitemap status says "Success". Check "Pages" once a month.

### 7.9 Go-live checklist (suggested wording, the developer to rewrite or approve)
Why: an app builds fine without its Firebase keys, but sign-in is then hidden with no warning. Mauritian Creole's live sign-in was off for this reason (29 Dec 2026), and Cello's live build was missing its `VITE_FIREBASE_*` values. Run this checklist before the first live deploy of any app, and again after any change to its deploy workflow.

Keys each app needs (check the names against its `deploy.yml` before going live, because the names are copied from the notes):
- Cello: repo variables `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`.
- Mauritian Creole: repo secrets `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`.
- Shrunken Head PDF: its Firebase values are repo secrets. Confirm the exact names in its `deploy.yml`.
- Sports massage: flagged as fine in the 29 Dec 2026 review, but not re-checked against its `deploy.yml`. Confirm the names there.
- afterd: Firebase Hosting settings live in `init.json`. It has no sign-in, so this list does not apply.

Where to find each value (beginner steps):
1. Open console.firebase.google.com and choose the app's Firebase project.
2. Click the gear icon next to "Project Overview", then click "Project settings".
3. Scroll to "Your apps" and click the web app.
4. Under "SDK setup and configuration", choose "Config".
5. Copy `apiKey`, `authDomain`, `projectId` and `appId`. Success: all four are filled in. Button names here are from memory, so check them against the screen.

Where to put each value:
1. Open the app's repo on GitHub, then click "Settings", "Secrets and variables", "Actions".
2. Use the "Secrets" tab for a secret, or the "Variables" tab for a variable.
3. Click "New repository secret" or "New repository variable". Type the name exactly as listed above, paste the value, then click "Add secret" or "Add variable".

Sign-in domain: add the live domain under Authentication, then "Settings", then "Authorised domains" (section 7.3).

Post-deploy test (mandatory before it counts as live):
1. Open the app's repo, then "Actions", and wait for the deploy to show a green tick.
2. Open the live address in a private window (in Chrome, press Cmd+Shift+N). Press Cmd+Shift+R if an old version shows (section 1).
3. Check that a sign-in button appears. If it does not, the keys are missing from the build: go back to the list above.
4. Sign in with Google. Check that the page shows you as signed in.
5. Sign out, then sign in with email and password.
6. Repeat steps 2 to 5 on a phone. Success: both methods work on both devices, and saved progress is still there.

Suggestion only, not built (ask the developer before adding it to any app): a step in `deploy.yml` before the build that stops with an error if any required key is empty, and names the missing one. The build would then fail loudly instead of going live without sign-in.

- Accessibility statement: a public page that names known gaps, the date last tested and how to report a barrier (GOV.UK Service Manual, accessibility statements). Each app needs one before launch. (Borrowed idea 3, 11.7.)

### 7.10 Shared components: change once, copy everywhere (approved by the developer 30 Dec 2026, Ko-fi pilot)
- What it is: some kit files are copied, unchanged, into each app by a script. The kit holds the only copy anyone edits. `shared.json` in the kit lists the files, in bundles. Section 7.11 lists the bundles.
- Each app has a `kit-shared.json` that names its shared folder and the bundles it wants. The files land in that folder, with a lock file that records what they should be.
- Never edit a file in the shared folder inside an app. The app's checks run `check-shared.mjs`, which fails when a shared file was changed there.
- To change a shared piece: 1. change it in the kit and open a draft PR. 2. In each app, on a new branch, run `node scripts/sync.mjs <path to the app>` from the kit. 3. Run the app's own tests, look at phone and desktop, and open a draft PR with screenshots. Each app still goes live only on the developer’s Merge.
- To see which apps are behind: `node scripts/sync.mjs <path to the app> --check`.
- Differences between apps go in colour tokens, set in the app's own CSS, or in props. If an app needs something a token or prop cannot do, add one in the kit.
- A shared file imports only from its own bundle, never from the app or from a package other than React. A component with hooks or click handlers starts with `'use client';`, or the Mauritian Creole build (Next) fails. The kit's tests check both.
- Not shared: colours, fonts, lessons, quizzes, sign-in setup, database rules, and afterd's design.

- Layout faults found on 1 Jan 2027, now rules: a striped row or list item fills its box (a global `li { max-width: 70ch }` stops it short); the footer card is no wider than the page column and everything in it shares one left edge; Privacy, Contact and Terms sit after Show more, never inside the faded part; nothing opens or closes itself on a timer, a hint is a line of text by the button.

### 7.11 One look, one voice: what every app shares (developer, 1 Jan 2027: reuse components, styles, colours and wording)
Before writing anything new, go down this list and stop at the first yes.
1. Is it in a shared bundle? Use it, unchanged.
2. Is it in the kit but not shared yet? Share it: add it to `shared.json`, then sync.
3. Does one app have it and another need it? Move the best version into the kit, then share it.
4. Only one app needs it? Keep it in that app and tag it [APP] here.

| Bundle | What it gives | Used by |
|---|---|---|
| `base` | `base.css`: focus never hidden under bars, 44px row title links, focus and bars that survive Windows high contrast | Cello, Shrunken, Mauritian, sports massage |
| `controls` | `Switch.tsx` (on/off, section 5.17), `Fold.tsx` (tap-to-open section, 5.9), `PermissionNotice.tsx` (5.25), `controls.css` | Cello, Shrunken, Mauritian, sports massage (adopt one piece at a time) |
| `problems` | `Problem.tsx`, `CrashGuard.tsx`: error and crash pages that lead with the next step (section 5.4a) | Cello, Shrunken, Mauritian, sports massage |
| `words` | `lib/standard.ts`: footer links, install, sign-in, save prompt, delete account, not found, offline, page titles | Cello, Shrunken, sports massage |
| `pwa` | `lib/pwa.ts`: install, and updates that never reload under someone's hands | Shrunken, sports massage |
| `seo` | `seo-pages.mjs`: real HTML pages, sitemap and llms.txt from the app's own content (section 7.8) | Cello, sports massage |
| `kofi` | Ko-fi wording, components and styles (section 5.10) | all four |
| `playbook` | the public playbook page | afterd |

- An app keeps its old file name as a one-line re-export (for example `export * from './kit-shared/lib/standard'`), so nothing else has to change.
- Mauritian Creole keeps its own words (English and French) and its own update code; Cello keeps its own update code (JavaScript). Move them over when next touched.
- Not shared yet, best first: messages and Done (5.4, 5.6), update banner, not found and offline screens, password field, delete account, feedback form, header and tab bar. Each app has changed its copy, so each move needs screenshots.

**Colours.** Each app keeps its own palette. Shared pieces never name a colour: they read tokens, and the app sets the values. Use these names: `--kit-ink` (words), `--kit-bg`, `--kit-accent` (actions), `--kit-line`, `--kit-stripe`, `--kit-error`, `--kit-ok`, `--kit-focus`, `--kit-radius`, `--kit-display`, `--kit-g1` and `--kit-g2` (bar gradient), and `--kofi-*` for Ko-fi. A new shared component that needs a colour adds a token with an AAA default.

**Wording.** A line that two apps show lives in `lib/standard.ts` (or `lib/kofi.ts`), never typed twice. New wording is a suggestion until the developer approves it (section 1).

- Fixed wording lives in one place: shared error and empty-state lines are kept once, as in the design-system token and content libraries (Atlassian and IBM Carbon content guidance). Each app's `lib/standard.ts` is the source. (Borrowed idea 9, 11.7.)
## 8. Per-app differences
App-only rules are tagged [APP] where they sit. Brand look stays with each app (section 3.4). Montserrat in every app's own fonts are app overrides (section 3.2).
- Mauritian Creole's smallest text is 14px for labels, counts, levels, status, credits and the footer; reading text, buttons and tabs stay 16px or bigger (developer, 31 Dec 2026). Every other app keeps 16px (section 3.2).
- afterd keeps its own fonts (developer, 10 Dec). It is a static site, not a PWA.
- Sports massage adds plum (#6B2D5C) and saffron (#F2C14E) tokens, used only for term highlights, progress fill and lesson icons.
- Shrunken sends feedback to GitHub issues and has a Terms page (AGPL).
- Mauritian keeps Montserrat and its dark scheme, but its buttons follow the 8px radius (decision 21), not the pills its own CLAUDE.md describes. The on-off `Switch` stays round, as a switch is not a button.

## 9. Checklists
New screen: the checks at the end of section 2.

Before the first live deploy of an app, or after a change to its deploy workflow: the go-live checklist in section 7.9.

Before a PR is ready:
- Phone and desktop screenshots in the thread (section 1).
- axe-core with the AAA tags, then keyboard only, 320px wide and 200% zoom (section 7.6).
- Search the text for "me", "my" and "I" (section 4.1).
- Any new copy came from the developer, or is marked "[copy from the developer]" (section 4.4).
- No greyed-out or `disabled` buttons, no `confirm()`, and one primary button per screen (section 5.1).
- Buttons are content-width: none is stretched across a panel, card or form unless the PR says why (section 5.1, button width). Labels are left-aligned and button shapes have an 8px radius.
- No text under 1rem and no all capitals (section 3.2). Targets 44px, list links included (section 3.1).
- Each page has its own "Page: App" title; foreign words carry `lang`; the manifest does not lock orientation (sections 3.1 and 7.5).
- Forced colours on: focus and control edges still show (section 3.1).
- Store copy and claims checked against section 7.7 (research only, no console changes without the developer).

Self-review before any UI PR (developer, 30 Dec 2026: "you should have picked this up in the review"). Run it on your own change before asking the developer to look, and say in the PR which items you checked:
- Spacing between repeated items: do repeated blocks (levels, cards, rows) have enough space to read as separate? Compare with the gap between sections.
- Repeated or redundant wording: does the same words appear in a heading and the line under it, or in two places on one card? Say each thing once.
- Nested containers: does a box sit inside another box that says the same thing? Use one container per item unless a second one adds a control or a state.
- Look-alike, different meaning: do two labels look the same but mean different things (for example a module and a level)? Give each its own shape and size.
- Where the user is: is the current place (module, page, step) still visible while they move through it, for example a sticky heading?
- Then check the items above on phone and desktop, at 320px (the same as 400% zoom) and 200% zoom.

## 10. Quiz rules for learning apps [KIT]
- Mix the session. Spread cards across topics (muscles, regions, nerves, landmarks) and question types. Never let one topic fill a set.
- No repeats in a row. Two cards in a row never share the same topic, unless only one topic is left. Due cards still come first.
- Sensible wrong answers. Take them from the same area as the right answer (same body group or topic). Never mix in items from an unrelated area. A wrong answer must never be right too. Skip a question if two answers fit.
- Vary the question type. Use a mix such as name, fill the gap, which one does this, story. Keep the same question type from repeating back to back.
- Check every fact. Each question cites a source, and each source supports the exact claim. Mark unchecked facts `reviewed: false` until the developer’s teacher has checked them.
- Wording. Short, plain sentences. Name the thing being asked about in the prompt only where the question needs it. Never give the answer away in the prompt. Copy is approved by the developer before it ships.
- Feedback. Show the right answer, a tick or cross with words, and the reason in one or two sentences.
- Tests. Each app has tests that fail when two cards in a row share a topic, or a wrong answer comes from an unrelated area.

## 11. Lessons learned and first-day checklist
Suggested wording, Claude 1 Jan 2027, the developer to rewrite or approve (section 1). Each lesson cost real time once. The rule after it is the one to follow now, and the section shows where the detail lives. Read this chapter before the first task on any app.

### 11.1 Lessons learned
Each lesson gives what happened, the rule, and the section to follow.

- **Sign-in was silently off on live apps.** The deploy had no Firebase keys, so the build worked and sign-in was hidden with no warning. every app were both affected (29 Dec 2026). Rule: run the go-live checklist (7.9) before the first live deploy and after any change to a deploy workflow. After every deploy, the developer checks a signed-in screen on a phone, because the cloud cannot sign in (section 1).
- **GitHub's free Actions allowance runs out.** Private repos get 2,000 Actions minutes a month. Every PR runs checks and previews, and usage reached 90% on 31 Dec 2026. Rule: keep PRs as drafts until ready, batch related changes into one PR per app, deploy each app once per bundle, and never add a nightly deploy schedule (removed 1 Jan 2027). Section 1 and 7.2.
- **Ko-fi wording changed several times in a week.** Each change reset the comparison. Rule: settle the wording and placement first, then change one thing at a time, with a dated note (section 5.10).
- **Firebase preview channels hit their quota.** Previews failed with a 429 error until old channels were deleted. Rule: previews last one day and only on PRs marked ready (7.2). When a preview fails with 429, clear old preview channels before retrying, and ask the developer first if a delete is needed.
- **Public repos leaked history and broke image licences.** A personal email address sat in commit history, and rawpixel faces under a licence that forbids redistribution were in the code. Rule: keep repos private unless the history is clean and every image is licensed for public use (Shrunken's own CLAUDE.md records this). All four app repos stayed private (developer, 31 Dec 2026). afterd uses no rawpixel images.
- **Public copies went stale.** The public playbook page was out of date for about three weeks, from about 10 to 30 Dec 2026. Rule: when the kit changes, update the kit `PLAYBOOK.md` and the public page at afterdarkdesigns.co.uk/playbook in the same change, then check both (11.3, step 11).
- **Two threads made the same change.** Overlapping threads produced duplicate PRs. Rule: one thread per topic. If the developer types about another thread's topic, forward it and tell the old thread to stand down.
- **Stacked PRs conflicted in the same file.** Shrunken PRs 37 and 38 both changed `Footer.tsx`. Rule: merge one PR at a time and rebase the next, or stack them and say so in both PRs.
- **App rules disagreed with the playbook.** Some app files still said "the developer writes all copy" after the suggest-then-approve rule (10 and 14 Dec 2026). Rule: the playbook wins, and each app's CLAUDE.md points to it (section 1, and 11.1 lesson 12 for the overall rule).
- **One rule was set in two places.** The playbook says 16px minimum text, and Mauritian Creole allows 14px for small labels (31 Dec 2026). Rule: an app difference goes in section 8 with its date. Never change a shared rule for one app.
- **Built look was rejected late.** Greyed-out buttons, a full-width Ko-fi button and centred footer text were all rejected after building (14 Dec 2026, 30 Dec 2026). Rule: read sections 3.3, 5.1 and 5.10 before building. Buttons are never grey or stretched, and text is never centred.
- **the developer could not see the work.** Preview links do not open for the developer, and the cloud cannot reach signed-in screens. Rule: send phone (390px) and desktop (1280px) screenshots in the thread with every UI PR (section 1).
- **Copy was invented or shipped unapproved.** Rule: Claude suggests wording, marked "Suggested wording", and the developer approves it before it ships (section 1, and 4.4).
- **Analytics changed twice.** Google Analytics was removed on 9 Dec 2026 and replaced with Cloudflare Web Analytics, which is cookieless and counts page views only (6.6, 6.10). Rule: use Cloudflare from the start, and count Ko-fi clicks through `/tip/<spot>`.
- **Google sign-in showed a default name and a personal address.** Rule: set the public-facing name and support email before launch (7.1, step 2).
- **Installed apps kept old code.** Updates reached browsers, but installed Android apps needed a reinstall once (31 Dec 2026). Rule: follow section 7.4 and test the update path on an installed copy before launch.

### 11.2 First-day checklist
Claude works through these before writing code, and says which ones are done in the first reply.
- [ ] Read sections 1, 2 and 11.1.
- [ ] Confirm the repo is private, and attach it with `add_repo`. If a permission or repo is missing, ask the developer for it with a card straight away.
- [ ] Ask the developer one card for the decisions that change the goal: app name, whether it needs sign-in, Ko-fi in or out, and where the Ko-fi asks appear (5.10).
- [ ] Check the GitHub Actions allowance before any PR run, and plan one bundle per app.
- [ ] Write the list of secrets and variables the app needs, from section 7.9, before the first deploy.
- [ ] Agree the regular checks in 11.4 and note who runs each one.
- [ ] Put the decisions into the app's `CLAUDE.md` and its memory, with dates.

### 11.3 New app from zero to live (ordered)
Each step points to the section with the detail. Do them in order, and do not start step 6 until steps 1 to 5 are done.
- Step 1: **Repo.** Create a private repo from the kit template. Attach it, then add `CLAUDE.md` pointing to this playbook (7.1, step 10).
- Step 2: **Decisions.** Settle the first-day checklist (11.2).
- Step 3: **Firebase, if the app has sign-in.** Enable Google and email sign-in, publish `firestore.rules`, and set the public-facing name and support email (7.1, step 2).
- Step 4: **Domain and analytics.** Add the custom domain and its DNS records (7.3). Create the Cloudflare Web Analytics site and its token (6.6).
- Step 5: **Deploy settings.** Add the secret, variables and `.env.example` (7.2). Run the go-live checklist in 7.9 against the app's `deploy.yml`.
- Step 6: **Shell.** Manifest, icons, service worker with a build-stamped version, and page titles (7.4, 7.5). Take header, tab bar, footer, Ko-fi, sign-in and update banner from the shared bundles (5.13, 5.15, 7.10, 7.11), not by copying.
- Step 7: **Screens and copy.** Build from sections 5 and 6 for the app type. Suggested wording is marked and approved by the developer before it ships (section 1).
- Step 8: **Checks.** axe-core with AAA tags, keyboard only, 320px, 200% zoom, and forced colours. Run the self-review and checklist in section 9.
- Step 9: **Screenshots and PR.** Phone and desktop screenshots in the thread, then one draft PR per change. Bundle the changes to save Actions minutes (section 1).
- Step 10: **Go live.** On the developer’s "merge", deploy once. Then the developer checks a signed-in screen on a phone, and Claude checks that a page view shows in Cloudflare within a few minutes (6.10). Add the domain to the sign-in authorised domains (7.3).
- Step 11: **Afterwards.** Link the app from afterd's Apps page, submit the sitemap in Search Console (7.5), and update the public playbook page at afterdarkdesigns.co.uk/playbook with any new lesson (11.1).

### 11.4 Regular checks: validation and verification (suggested routine, the developer to approve)
Why: most of the lessons above were found late, by a person, after a live change. A routine catches them sooner. Prefer scripts run from a laptop or by Claude in a thread over scheduled Actions, because every scheduled run uses the free GitHub minutes (section 1). No scheduled workflows are kept (removed 1 Jan 2027).

Existing tools:
- `scripts/audit.mjs` (kit): serves a built app and runs axe-core with AAA tags, focus and zoom checks. Use: `NODE_PATH=$(npm root -g) node scripts/audit.mjs <built folder> <report folder> [start paths]`. Section 7.6.
- `scripts/sync.mjs --check` (kit): says which shared files are behind in an app, and exits 1 if any are. Use: `node scripts/sync.mjs ../<app> --check`. Section 7.10.
- `scripts/seo-pages.mjs` (kit) and each app's `scripts/seo.mjs`: writes the pages and sitemap. Section 7.8.
- `scripts/check-playbook-layout.cjs` (afterd): checks the public playbook page for sideways scroll, page-column overflow and broken images, at 390px and 1280px.

| When | Check | How | Who |
|---|---|---|---|
| After every deploy | Build, typecheck and tests pass | The app's quality gate (section 7.6) | Claude |
| After every deploy | Firebase keys present and sign-in visible | Check the live build's sign-in, then a signed-in screen on a phone | the developer (the cloud cannot sign in) |
| After every deploy | Page view counted | Cloudflare Web Analytics within a few minutes (6.10) | Claude |
| After every deploy | New version shows, no stale service worker | Hard refresh (Cmd+Shift+R) and check the version string (7.4) | developer |
| Weekly | Accessibility | `audit.mjs` on each app's built folder: axe AAA, 320px, 200% zoom, keyboard | Claude, in a thread |
| Weekly | Kit copies current | `sync.mjs --check` for each app | Claude |
| Weekly | Sitemap and pages | Open `sitemap.xml` on each live app, and check Search Console shows Success | Claude, then the developer for Search Console |
| Weekly | Actions minutes | GitHub billing page (Settings, Billing and plans): usage below 75% of the free allowance | Claude warns, the developer confirms |
| Monthly | Ko-fi numbers | Cloudflare `/shown/card` and `/tip/card` counts, compared with Ko-fi tips, in the same period (5.10) | the developer, with Claude's summary |
| Monthly | Lighthouse and layout | Lighthouse on one page per app, run locally; `check-playbook-layout.cjs` on afterd | Claude |
| Monthly | Playbook and lessons | Kit `PLAYBOOK.md` and the public page match (11.1, lesson 6); add one line per new lesson | Claude drafts, the developer approves |

Gaps: there is no broken-link checker yet. Until one is added to `audit.mjs`, Claude checks the links on each changed page by hand in the PR. Lighthouse is not scripted.

The test scope for each release is in 11.5.

Each result is reported in the thread as a short list of what passed and what failed, with the screenshots for any visual failure. A failed check is a PR, not a silent fix.

- Lighthouse PWA check, monthly: installability, offline response, a maskable icon and a themed address bar, run locally (web.dev, Lighthouse PWA guidance). (Borrowed idea 6, 11.7.)

### 11.5 What testing covers (suggested scope, the developer to approve)
Run the relevant part of this list for each release. A line that does not apply to an app is marked "not applicable" with a reason, not left out.

- [ ] **Accessibility.** axe-core with the AAA tags clean (section 7.6). Text contrast 7:1. Every control reachable by keyboard, with a visible focus ring. Works at 320px and at 200% zoom. Forced colours and reduced motion still read. No information by colour alone.
- [ ] **Sign-in.** Firebase keys present in the live build (7.9). Google and email sign-in work on the live domain (7.3). Sign out works. Delete account removes the user's data and sign-in (5.15). Checked by the developer on a signed-in screen, because the cloud cannot sign in.
- [ ] **Offline and install.** The app shell opens with the network off, and the offline screen says what still works (7.4). "Install app" works, a second tap does not error, and an installed copy gets the update (7.4, 11.1 lesson 16).
- [ ] **Performance.** Lighthouse on the home page and the heaviest page, run locally (11.4). Images lazy-loaded and sized (section 3.4). No page waits on a third-party script.
- [ ] **SEO and sharing.** Each page has its own title and description. `sitemap.xml` loads and lists the live pages. Search Console shows Success (7.5, 7.8). Share image and app link checked.
- [ ] **Content.** Copy approved by the developer (section 1). Facts cite a source, and unchecked facts are marked `reviewed: false` (section 10). British spelling, no em dashes, no "me" for the developer (section 4.1). Links open the right page.
- [ ] **Analytics and privacy.** A page view appears in Cloudflare (6.10). Ko-fi clicks go through `/tip/<spot>` and views through `/shown/card` (5.10). No cookies and no consent banner (6.6). Privacy page matches what is stored (6.8, 6.9).
- [ ] **Security and rules.** `firestore.rules` published and tested against a signed-out user and a signed-in user (7.1). No secrets, `.env.local` or admin email in the repo (section 1). `.env.example` has placeholders only. The repo's history has no personal email address (11.1 lesson 5).
- [ ] **Kit copies.** `sync.mjs --check` reports nothing behind (7.10). Shared pieces are not edited inside the app.
- [ ] **App's own checks.** The app's quality gate passes (typecheck, tests, build). Learning apps: quiz rules (section 10), the audio where a human recording exists (app CLAUDE.md), and the app's own reading and study flows.

### 11.6 Using Claude and GitHub well (suggested rules, the developer to approve)
Why: the plan has a usage limit, and the free GitHub allowance is shared by every private repo. These rules keep both for the work that matters.

Claude usage:
- Batch related asks into one thread per topic. Each thread re-reads its repo, so many small threads cost more than one well-scoped one (section 1).
- Use the lowest model that can do the job. Haiku for small edits, Sonnet for most building, Opus only for visual or accuracy-sensitive checks and when stuck (section 1).
- Ask for one page or one change at a time, not a whole-app sweep.
- Do copy tweaks by hand in GitHub where that is quicker, and hand them to the developer as a short list.
- Resolve finished threads once their work is merged or answered, so they stop taking attention.
- Start a fresh thread when the context is long, with a short summary in the first message.

GitHub usage:
- One push per app per bundle. Keep PRs as drafts until the bundle is ready (section 1).
- Previews only for PRs marked ready for review (7.2).
- Prefer local scripts (section 11.4) over scheduled Actions. No nightly deploys: they were removed on 1 Jan 2027.
- Check the Actions minutes on the GitHub billing page before a large run. Warn the developer at 75%.
- Deploy each app once per bundle, after the developer says "merge" (section 1).
- Do not re-run failed checks in a loop. Read the failure first, fix it, then push once.

### 11.7 Borrowed ideas (the developer asked for these on 1 Jan 2027; each is now in the section named)
Why: other public playbooks and design systems have solved some of the same problems. These are the strongest ideas we do not yet have in this playbook, with the source for each. Claude wrote them from the published guidance named, not from a fresh read of each page this session, so check the source before a rule is added.

1. **Error summary at the top of a form.** Long forms list every error above the form, each linked to its field, and move focus there on submit (GOV.UK Design System, error summary). Now in 5.3 and 5.19.
2. **Check your answers before a submit.** A short summary of what is about to be sent, with a change link for each line, before feedback or account deletion is confirmed (GOV.UK Design System, check answers pattern). Now in 5.24.
3. **A public accessibility statement.** A page that names known gaps, the date last tested, and how to report a barrier (GOV.UK Service Manual, accessibility statements). Each app needs one before launch. Now in 7.9.
4. **Every drag has a button.** Any swipe or drag, such as the screenshot tour, has a visible button that does the same thing (WCAG 2.2, 2.5.7 Dragging Movements). The arrows in 5.11 already do this. Now in 5.11.
5. **Sign-in that does not need memory.** Allow paste into password fields and do not ask for a puzzle or a memorised code (WCAG 2.2, 3.3.8 Accessible Authentication). Now in 5.3 and 5.19.
6. **Lighthouse PWA category in the monthly run.** Installability, offline response, a maskable icon and a themed address bar, run locally (web.dev, Lighthouse PWA guidance). Now in 11.4.
7. **Digital Asset Links for Android.** The `assetlinks.json` file lets a trusted web activity open the app without a browser bar (Google Play, trusted web activity guidance). Needed before any Play Store build. Now in 7.7.
8. **A data safety answer that matches the code.** The Play Console data safety form must match what the app stores (Google Play Console policy). Now in 7.7.
9. **Name the fixed wording once.** Shared error and empty-state lines live in one place, as in the design-system token and content libraries (Atlassian and IBM Carbon content guidance). We already do this with `lib/standard.ts` (7.11); now in 7.11.

### 11.8 Bundling changes without conflicts (suggested rules, the developer to approve)
Why: when several threads edit the same shared files at once, mainly `shared.json` in the kit, their pull requests clash and need hand repair. These rules keep each bundle to one clean pull request per repo.

- One branch and one draft pull request per repo for a whole bundle. Stack every change for that app onto that branch, and open one draft.
- Merge the kit first. Then re-sync each app from the kit's main branch before its pull request is opened or updated.
- Only one thread edits `shared.json` at a time. Other threads queue their entries for that thread rather than editing the file themselves.
- Keep pull requests as drafts until the developer says merge, and deploy each app once per bundle (11.6).
- Minutes: one bundle instead of many small pushes saves GitHub Actions minutes, roughly 60 to 70% (an estimate, not measured; see chapter 1). Claude warns the developer before a bundle starts a large run.

## Appendix E. Good examples from the live apps (30 Dec 2026)
Every image is a screenshot of a live app, taken on 30 Dec 2026 with signed-out access: phone at 390px and desktop at 1280px, files in `assets/examples/`. Nothing here is built from the kit's CSS. The earlier mock-ups (a page of kit CSS, `assets/examples/components/` and its build script) were removed on 30 Dec because they showed layouts no app had shipped. Captions are suggestions for the developer to rewrite or approve (section 1); they are not shipped copy. Where a screenshot differs from the playbook, the "Differs" note says so, and the playbook wins.

- **Header, tabs and tea pill (sections 5.10 and 5.13).** Sports massage home. Suggested caption: "A slim gradient bar with the app name and one Menu button, the tab bar below on a phone and inline on a desktop, and the Ko-fi pill under the first line of intro text." Files: `assets/examples/sports-massage-header-and-tabs-phone.png`, `assets/examples/sports-massage-header-and-tabs-desktop.png`. Differs: the pill's extra wording on desktop ("Free with no ads, in this economy!?") is not in the playbook.
- **Menu open (section 5.13).** Sports massage. Suggested caption: "The menu is a white card under the button: Feedback, Privacy and the tea link, with the button now reading Close." Files: `assets/examples/sports-massage-menu-open-phone.png`, `assets/examples/sports-massage-menu-open-desktop.png`. Differs: the tea link label wraps awkwardly on a phone.
- **Superusers page (section 5.28).** Sports massage, owner view with demo data after tapping Make Alice Test a superuser. Suggested caption: "One card per person who has signed in, a button that names them, and a status line that says what happened." Files: `assets/examples/sports-massage-superusers-phone.png`, `assets/examples/sports-massage-superusers-desktop.png`.
- **Footer: Ko-fi box above, Feedback, Footer heading with Show more, legal lines last (sections 5.2, 5.8 and 5.10).** Shrunken. Suggested caption: "The Ko-fi box first, then Feedback, a Footer heading with faded credits and Show more, then Privacy and Rules of use, with the licence and source last." Files: `assets/examples/shrunken-footer-phone.png`, `assets/examples/shrunken-footer-desktop.png`. Differs: the footer card is the app's pink wash, not the grey. Sports massage still has the Ko-fi box inside its card until the roll-out merges, so re-shoot it then.
- **Sign-in form and password field (sections 5.3 and 5.19).** Sports massage account page. Suggested caption: "Visible labels above each field, a Hide password button with words, and 'I've forgotten my password' as a plain link." Files: `assets/examples/sports-massage-sign-in-phone.png`, `assets/examples/sports-massage-sign-in-desktop.png`. Differs: buttons are pills, but section 5.1 says 8px.
- **Support section (section 5.10).** Sports massage account page. Suggested caption: "One static note signed by the developer, with one filled tea button." Files: `assets/examples/sports-massage-support-section-phone.png`, `assets/examples/sports-massage-support-section-desktop.png`.
- **Feedback, guest (section 6.4).** Sports massage. Suggested caption: "A signed-out visitor sees why they need to sign in, and one Sign in button." Files: `assets/examples/sports-massage-feedback-guest-phone.png`, `assets/examples/sports-massage-feedback-guest-desktop.png`. Differs: pill button.
- **Delete account page (section 5.15).** Sports massage. Suggested caption: "Plain steps, a heading for what is removed, and one button back to the Account page." Files: `assets/examples/sports-massage-delete-account-phone.png`, `assets/examples/sports-massage-delete-account-desktop.png`. Differs: pill button.
- **Page not found (section 5.15).** Sports massage. Suggested caption: "A short title, one line that says what happened, and one button home." Files: `assets/examples/sports-massage-not-found-phone.png`, `assets/examples/sports-massage-not-found-desktop.png`. Differs: pill button.
- **Save your progress (section 5.15).** Sports massage home. Suggested caption: "One inline card with a Create an account button and a Not now link." Files: `assets/examples/sports-massage-save-prompt-phone.png`, `assets/examples/sports-massage-save-prompt-desktop.png`. Differs: pill button.
- **On/off switch (section 5.17).** Sports massage settings. Suggested caption: "Each switch says On or Off in words, with a line under it that explains what it does." Files: `assets/examples/sports-massage-switch-phone.png`, `assets/examples/sports-massage-switch-desktop.png`.
- **Striped rows and favourite hearts (sections 5.14 and 5.16).** Sports massage lessons. Suggested caption: "Rows alternate between white and a warm wash, and each lesson has a heart on the right." Files: `assets/examples/sports-massage-lessons-striped-favourites-phone.png`, `assets/examples/sports-massage-lessons-striped-favourites-desktop.png`.

No live screenshot yet (so no example, and none is faked): progress path and Done (5.6), failure and success messages (5.4), expandable text outside the footer (5.7), offline notice, install panel and update banner (5.22), report a fact (5.24), permission notice, teacher note, quiz screens (5.27) and sync status (5.21). These need a signed-in or in-app state that a signed-out visit can't reach. Take them from the live apps when the developer or a Chrome session can reach them.

Wrong, stale or contradictory rules fixed in the 30 Dec audit: the Ko-fi box sits above the footer card (5.2, 5.10, 5.15); the tea pill goes under the first intro text and the header tip is dropped (developer, 30 Dec); the tip card prefers a success screen but may show on the home page (5.10); the suggested strings in 5.3 and 5.15 use contractions; the Ko-fi hearts follow the 1rem rule (3.2).
