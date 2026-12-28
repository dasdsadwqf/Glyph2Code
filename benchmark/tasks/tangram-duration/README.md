# tangram-duration

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tangram-duration` · **Anchor** `f743a0db62a8-p007-25b6f6cc38:1`

Visualizing Proximity-Based Spatiotemporal Behavior of Museum Visitors using Tangram Diagrams, p. 7, Fig. 7, panel 编码示意

**Drawing source**  [TangramGlyph.vue](../../../dataset/glyphs/tangram/TangramGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "duration": 1.0,
  "guideShare": 0.4088961327394873
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tangram-duration --example public.png
python evaluation/evaluate.py tangram-duration --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tangram-duration.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
