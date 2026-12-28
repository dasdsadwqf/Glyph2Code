# superellipsoid-wire

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `superellipsoid-wire` · **Anchor** `7e83955a46d9-p002-77c019040e:1`

Superellipsoid-based, Real Symmetric Traceless Tensor Glyphs Motivated by Nematic Liquid Crystal Alignment Visualization, p. 2, Fig. 2

**Drawing source**  [NematicGlyph.vue](../../../dataset/glyphs/nematic/NematicGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "alpha": 0,
  "beta": 4,
  "azimuth": 45,
  "elevation": 30
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py superellipsoid-wire --example public.png
python evaluation/evaluate.py superellipsoid-wire --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/superellipsoid-wire.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
