# decal-maps-pressure

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `decal-maps-pressure` · **Anchor** `e09951146be3-p007-8548113b97:1`

Decal-Maps: Real-Time Layering of Decals on Surfaces for Multivariate Visualization, p. 7, Fig. 8, panel 8(c)

**Drawing source**  [DecalMapsGlyph.vue](../../../dataset/glyphs/decal-maps/DecalMapsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "level": 2,
  "lightness": 1.051643
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py decal-maps-pressure --example public.png
python evaluation/evaluate.py decal-maps-pressure --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/decal-maps-pressure.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
