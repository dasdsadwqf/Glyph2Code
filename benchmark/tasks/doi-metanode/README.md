# doi-metanode

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `doi-metanode` · **Anchor** `6ecfab5223bd-p009-65f6bdaf81:1`

A Modular Degree-of-Interest Specification for the Visual Analysis of Large Dynamic Networks, p. 9, Fig. 2

**Drawing source**  [DoiMetanodeGlyph.vue](../../../dataset/glyphs/doi-metanode/DoiMetanodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": {
    "mode": "schematic",
    "upperAngle": 26.760954544856745,
    "lowerRatio": 0.2
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py doi-metanode --example public.png
python evaluation/evaluate.py doi-metanode --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/doi-metanode.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
