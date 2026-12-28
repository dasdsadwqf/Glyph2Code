# shape-space-star

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `shape-space-star` · **Anchor** `6139fc9925f1-p004-46df667102:1`

Visual Exploration of Time-Series Data with Shape Space Projections, p. 4, Fig. 2

**Drawing source**  [ShapeSpaceGlyph.vue](../../../dataset/glyphs/shape-space/ShapeSpaceGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.28164446010693167,
    0.1977620235123854,
    0.20775923597982676,
    0.5820361515070328,
    0.7589864906309767,
    0.8798088255797812,
    0.8863552321803004,
    0.8564021540394502
  ],
  "timePosition": 0.0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py shape-space-star --example public.png
python evaluation/evaluate.py shape-space-star --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/shape-space-star.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
