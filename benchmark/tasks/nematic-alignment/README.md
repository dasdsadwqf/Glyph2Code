# nematic-alignment

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `nematic-alignment` · **Anchor** `7e83955a46d9-p004-78ec543226:1`

Superellipsoid-based, Real Symmetric Traceless Tensor Glyphs Motivated by Nematic Liquid Crystal Alignment Visualization, p. 4, Fig. 4

**Drawing source**  [NematicGlyph.vue](../../../dataset/glyphs/nematic/NematicGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "alignment": 1,
  "biaxialFraction": 0,
  "azimuth": 44.16,
  "elevation": 32.36
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py nematic-alignment --example public.png
python evaluation/evaluate.py nematic-alignment --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/nematic-alignment.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
