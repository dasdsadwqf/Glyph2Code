# tangram-engagement

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tangram-engagement` · **Anchor** `f743a0db62a8-p005-c0af624167:1`

Visualizing Proximity-Based Spatiotemporal Behavior of Museum Visitors using Tangram Diagrams, p. 5, Fig. 3, panel 编码示意

**Drawing source**  [TangramGlyph.vue](../../../dataset/glyphs/tangram/TangramGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sides": [
    {
      "size": 0.91,
      "share": 0.5938258868087098
    },
    {
      "size": 0.7494525082410286,
      "share": 0.4506480053476498
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tangram-engagement --example public.png
python evaluation/evaluate.py tangram-engagement --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tangram-engagement.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
