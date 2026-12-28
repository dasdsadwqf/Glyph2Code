# tangram-ratio

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tangram-ratio` · **Anchor** `f743a0db62a8-p004-353c2b331c:1`

Visualizing Proximity-Based Spatiotemporal Behavior of Museum Visitors using Tangram Diagrams, p. 4, Fig. 2, panel a

**Drawing source**  [TangramGlyph.vue](../../../dataset/glyphs/tangram/TangramGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "ratio": 0.6,
  "mapping": "area"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tangram-ratio --example public.png
python evaluation/evaluate.py tangram-ratio --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tangram-ratio.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
