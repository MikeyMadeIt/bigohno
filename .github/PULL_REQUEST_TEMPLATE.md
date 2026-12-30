## What does this change?

<!-- One or two sentences. Link the issue it closes, if any: Closes #123 -->

## Why?

<!-- The learning problem this solves, or the bug it fixes. -->

## Screenshots / recording

<!-- For anything visual: the visualizer mid-run, ideally in both themes.
     A deep link (e.g. ?algo=quick&step=10) that shows the change is great too. -->

## Checklist

- [ ] `npm test` passes
- [ ] Tested by hand: play/pause, step forward **and back**, scrub to both ends
- [ ] Checked smallest/largest sizes and custom values (if applicable)
- [ ] Every new/changed string exists in **both EN and TL**
- [ ] Looks right in light **and** dark theme, on a narrow (mobile) viewport, and on desktop
- [ ] Keyboard controls still work (Space, ←, →, R); focus stays visible
- [ ] Counters and highlighted code lines match what the algorithm actually does
- [ ] No build step or new runtime dependency added; `node_modules/` not committed
- [ ] Deep links still work (`?algo=…&step=…`, `?lang=tl`, `?theme=dark`)
