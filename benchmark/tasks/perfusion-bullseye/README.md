# perfusion-bullseye

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `perfusion-bullseye` · **Anchor** `c9dab5ae169c-p015-e1a6a77cc9:1`

A Survey of Medical Visualization Through the Lens of Metaphors, p. 15, Fig. 13, panel bottom

**Drawing source**  [PerfusionBullseyeGlyph.vue](../../../dataset/glyphs/perfusion-bullseye/PerfusionBullseyeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"segments":[{"id":1,"rest":"#fbfffe","stress":"#fbfffe"},{"id":2,"rest":"#84ffa5","stress":"#84ffc6"},{"id":3,"rest":"#87ff84","stress":"#84ff9e"},{"id":4,"rest":"#ffffff","stress":"#3c0201"},{"id":5,"rest":"#85ffff","stress":"#86fee3"},{"id":6,"rest":"#85ffff","stress":"#f6ffff"},{"id":7,"rest":"#fbfffe","stress":"#93ffff"},{"id":8,"rest":"#85bf47","stress":"#84ffaa"},{"id":9,"rest":"#86eb71","stress":"#84ff8b"},{"id":10,"rest":"#0e0000","stress":"#ffffff"},{"id":11,"rest":"#85fd82","stress":"#84ff8b"},{"id":12,"rest":"#e5fffc","stress":"#795301"},{"id":13,"rest":"#d9ffff","stress":"#86ffd1"},{"id":14,"rest":"#7c951f","stress":"#85fedb"},{"id":15,"rest":"#290008","stress":"#0e0000"},{"id":16,"rest":"#e1ffff","stress":"#84fea7"}]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py perfusion-bullseye --example public.png
python evaluation/evaluate.py perfusion-bullseye --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/perfusion-bullseye.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
