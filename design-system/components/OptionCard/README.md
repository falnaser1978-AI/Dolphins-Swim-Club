# OptionCard

A radio-group row: one choice from a short list (season period, swim group). 64px min, `card`, `border`, `radius`.

- The radio tick sits at the start; title (`body-strong`) and a muted line; price at the end.
- Selected: border `primary` + `selected-inset` second pixel, filled dot in the tick.
- Use `role="radiogroup"` on `.opts` and `role="radio"` + `aria-checked` on each `.opt`.
