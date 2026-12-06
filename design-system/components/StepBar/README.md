# StepBar

The header of every flow screen: back button, screen title, language switch, then five numbered steps — Browse, Pick, Enroll, Discount, Pay.

- Done steps show a check on `primary`; the current step is `primary` with the `focus-ring` halo and a bold label; future steps are outlined in `input`.
- The connecting track is `border`, filled `primary` up to the current step. In Arabic the track runs right-to-left.
- Enroll has four sub-steps: show `.subprog` under the bar — a dot row (current dot stretched to 22px) and "Enroll 2 of 4 · Child details".
- Use `<ol>` with `aria-current="step"` on the current item.
