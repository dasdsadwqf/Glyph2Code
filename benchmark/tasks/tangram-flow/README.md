# tangram-flow

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tangram-flow` · **Anchor** `f743a0db62a8-p006-6d69272ad5:1`

Visualizing Proximity-Based Spatiotemporal Behavior of Museum Visitors using Tangram Diagrams, p. 6, Fig. 5, panel 5(b)

**Drawing source**  [TangramGlyph.vue](../../../dataset/glyphs/tangram/TangramGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "angle": 0,
  "sides": [
    {
      "size": 0.92517,
      "share": 0.3981364821386203
    },
    {
      "size": 0,
      "share": 0
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tangram-flow --example public.png
python evaluation/evaluate.py tangram-flow --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tangram-flow.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
