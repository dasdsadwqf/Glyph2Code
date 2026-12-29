# perceptual-scalability-state

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/perceptual-scalability-state/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `perceptual-scalability-state` · **Catalog anchor** `a092e460ccf3-p003-f049cb8a37:1`

The Perceptual Scalability of Visualization, p. 3, Fig. 6, panel bars-3x3

**Drawing source**  [PerceptualScalabilityStateGlyph.vue](PerceptualScalabilityStateGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "levels": [
    15,
    9,
    8,
    0,
    0,
    3,
    3,
    2,
    3
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs perceptual-scalability-state --example public.png
node evaluation/evaluate.mjs perceptual-scalability-state --reference target.png --index 0
~~~
