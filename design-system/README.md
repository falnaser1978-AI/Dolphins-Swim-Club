# Swim Club Sign-up

The design system behind the swim-class sign-up mobile prototype (`prototype/index.html`): a five-step flow — Browse, Pick, Enroll, Discount, Pay — that lets a parent enrol one or more children in a season of lessons and pay in a few minutes, in English or Arabic.

It is built on shadcn/ui conventions: neutral zinc tokens, one dark primary, cards with hairline borders, and the Card / Button / Badge / Input / Alert / RadioGroup / Skeleton patterns. Pool blue is kept for the brand mark only; photography carries the water.

## Voice

An everyday tool for busy parents: **calm, clear, trustworthy**.

- Ask, don't label: "What's your child's first name?" not "First name".
- Say what's missing, exactly: "Add your 8-digit mobile number".
- Say what happens with money: "Your card was not charged." "Brothers and sisters save up to 15%."
- Short sentences, sentence case, no exclamation marks in the flow (the one exception is marketing copy on the home band).
- Every string exists in English and Arabic. Amounts and phone numbers use Western digits in both and stay left-to-right inside Arabic text.

## Visual foundations

**Colour.** White `background`, `foreground` ink (zinc-950), `primary` zinc-900 for the one main action and every selected state. `muted` fills quiet panels; `muted-foreground` carries helper text (7.7:1). `border` outlines cards, `input` outlines controls. Status is only ever: `success` green (savings, done), `destructive` red (errors, Full), `warning` amber (fix-it prompts) — each with its `-bg` and `-border`. `brand` pool blue is the wave logo and nothing else. The dark theme is the same tokens at night, not a different look; `footer` stays dark in both.

**Type.** Geist for Latin, IBM Plex Sans Arabic for Arabic (both from Google Fonts). **16px is the floor** — no text is smaller. Body is 17px; inputs 18px. Weight does the hierarchy: 400 body, 500 buttons, 600 titles, 700 display. Latin display text is tightened (−0.015 to −0.035em); Arabic always runs at 0 letter-spacing (it breaks letter joins) with taller line-height (`ar-hero`, `ar-question`).

**Layout.** One phone column, 390px design width, 20px side gutter (`space-20`). Every flow screen: header with back · title · language switch, the StepBar, scrolling content cards, and a sticky bottom `.cta` bar with exactly one primary Button fading the content out under it.

**Shape.** `radius-md` (10px) for controls, `radius` (12px) for cards and alerts, `radius-sm` (8px) for badges, `radius-xl` (16px) for the hero photo. Elevation is a single hairline `shadow`, switched off in dark; depth otherwise comes from borders.

**Touch.** Every tap target is at least 48px (`tap-min`); primary controls are 56px (`control-lg`). Focus is always the `focus-ring`: 2px gap in the background colour, then 2px `ring`.

**Motion.** Quiet and quick: screens slide 24px and fade in .22s ease (mirrored in Arabic); buttons .15s; success moments "pop" with `cubic-bezier(.2,1.4,.4,1)` .45–.5s; skeletons pulse 1.8s. All looping motion stops under `prefers-reduced-motion`.

**Imagery.** Real pool photography, never illustration: the Home hero, the Browse season cards and the band. Text sits on photos only over a bottom scrim (`scrim`) in `on-photo` white. Every other screen has no imagery — the flow is the picture.

## Right-to-left

Arabic flips the whole layout with `dir="rtl"`; components use logical properties (`inset-inline-start`, `padding-inline-end`) so most of it is free. Only direction icons (back, forward arrows) mirror, via `.flip`. Phone inputs (`.prefix`) and amounts stay LTR. The language switch sits in the header's end corner and is labelled in the other language ("عربي" / "EN").

## Iconography

24px grid, 2px round-cap strokes (2.2–2.8 for small checks and crosses), drawn in `currentColor` in the code — Lucide-style. The set is in Assets › Icons. Icons sit beside text, never alone without an `aria-label`.

## Using this system

- Tokens are CSS custom properties with the same names as the prototype (`--primary`, `--muted-foreground`, `--radius-md`, `--shadow`…), so `components/bundle.css` and the prototype share class names one to one.
- Components are plain HTML + CSS (no framework): copy the markup from a component's preview and load `bundle.css` after `tokens.css`.
- One primary Button per screen. Secondary actions are outline. Destructive red is for errors and "Full", never for buttons.
- Never hide an unavailable option: show it Full (dashed, struck through) with a way out ("Notify me", another shift).

## Not extracted

- Screen-level layouts and flow logic (pricing, validation, sibling discount rates 10% / 15%) live in the prototype's script, not here.
- Apple Pay and Google Pay marks used on the wallet buttons belong to those companies; they are not included.
- Fonts are hosted on Google Fonts; no font files are bundled.
- Earlier prototype versions (`v1-seven-screens`, `v2-five-steps`, `v3-before-shadcn`) were not used; this system reflects `index.html` only.
