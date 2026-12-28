# label-binary

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `label-binary` · **Anchor** `f8996ff3087f-p001-afd49536b2:1`

Instance-Centric Visualization of Probabilistic Multi-Label Data, p. 1, Fig. 1, panel a

**Drawing source**  [RadialLabelsGlyph.vue](../../../dataset/glyphs/radial-labels/RadialLabelsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    1.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py label-binary --example public.png
python evaluation/evaluate.py label-binary --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/label-binary.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
