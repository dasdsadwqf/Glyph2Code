# decal-maps-earthquake

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `decal-maps-earthquake` · **Anchor** `e09951146be3-p008-b915199f17:1`

Decal-Maps: Real-Time Layering of Decals on Surfaces for Multivariate Visualization, p. 8, Fig. 11, panel 11(a)

**Drawing source**  [DecalMapsGlyph.vue](../../../dataset/glyphs/decal-maps/DecalMapsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "level": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py decal-maps-earthquake --example public.png
python evaluation/evaluate.py decal-maps-earthquake --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/decal-maps-earthquake.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
