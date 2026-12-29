# force-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/force-arrow/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `force-arrow` · **Catalog anchor** `b732dd9dbce3-p005-c4482eb2d3:2`

Sketching Uncertainty into Simulations, p. 5, Fig. 7, panel local force-field arrows

**Drawing source**  [ForceArrowGlyph.vue](ForceArrowGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "bearing": 56.338,
  "forceLevel": 0.1846
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs force-arrow --example public.png
node evaluation/evaluate.mjs force-arrow --reference target.png --index 0
~~~
