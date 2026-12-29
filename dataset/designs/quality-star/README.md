# quality-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/quality-star/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `quality-star` · **Catalog anchor** `75fee6a26451-p006-7db1b5f5b8:1`

Exploratory Visualization of Multivariate Data with Variable Quality, p. 6, Fig. 10

**Drawing source**  [QualityStarGlyph.vue](QualityStarGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "visibleLengths": [
    0.5492560847101766,
    0.5195460003930253,
    0.38859752818874865,
    0.9019033887416089
  ],
  "visibleQualities": [
    0.7916666666666666,
    0.625
  ],
  "recordQuality": 0.9504950495049505
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs quality-star --example public.png
node evaluation/evaluate.mjs quality-star --reference target.png --index 0
~~~
