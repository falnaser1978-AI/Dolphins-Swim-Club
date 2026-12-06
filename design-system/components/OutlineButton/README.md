# OutlineButton

Secondary actions: everything that isn't the screen's primary. Background fill, `input` border, `shadow`, `radius-md`.

Variants (all from the prototype):
- `.ghost` — full-width secondary ("Add to calendar"); `.ghost.added` turns success-coloured after it's done.
- `.wallet` — 56px express-pay button with the provider's own mark (follow Apple Pay / Google Pay guidelines; marks not included here).
- `.add` — dashed border for "Add another child".
- `.edit` — compact 48px "Edit" beside a summary row.
- `.link` — underlined text button for low-weight escapes ("Skip", "Change").

Never use two filled buttons on one screen; secondary is always outline.
