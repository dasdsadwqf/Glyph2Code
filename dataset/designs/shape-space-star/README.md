# shape-space-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/shape-space-star/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `shape-space-star` · **Catalog anchor** `6139fc9925f1-p004-46df667102:1`

Visual Exploration of Time-Series Data with Shape Space Projections, p. 4, Fig. 2

**Drawing source**  [ShapeSpaceGlyph.vue](../_shared/shape-space/ShapeSpaceGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.28164446010693167,
    0.1977620235123854,
    0.20775923597982676,
    0.5820361515070328,
    0.7589864906309767,
    0.8798088255797812,
    0.8863552321803004,
    0.8564021540394502
  ],
  "timePosition": 0.0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs shape-space-star --example public.png
node evaluation/evaluate.mjs shape-space-star --reference target.png --index 0
~~~
