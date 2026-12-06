# Button

The one filled, full-width primary action on a screen: it moves the parent to the next step. Exactly one per screen, in the sticky `.cta` bar at the bottom.

- Label is a verb phrase, sentence case, with a trailing arrow (`arrow` icon, mirrored in Arabic via `.flip`): "Continue", "Pay 51 KWD". No arrow on the final "Start again".
- **Disabled** is allowed, but always show the `.hint` line above it saying exactly what is missing ("Add your 8-digit mobile number").
- **Loading** (`.btn.loading`) swaps the arrow for a `.spin` and keeps primary colours; the label says what is happening ("Paying…").
- 56px tall (`control-lg`), `radius-md`, `primary` / `primary-foreground`, hover `primary-hover`.

Consumer provides: label text, the hint text, and the disabled/loading state.
