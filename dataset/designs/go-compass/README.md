# go-compass

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/go-compass/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `go-compass` · **Catalog anchor** `0113a1a524ce-p005-2ac2014d5f:1`

GO-Compass: Visual Navigation of Multiple Lists of GO terms, p. 5, Fig. 1

**Drawing source**  [GoCompassGlyph.vue](GoCompassGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "sizeValue": 0.10236220472440945,
  "presentFraction": 0.7724014336917563,
  "signal": 0.18823529411764706
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs go-compass --example public.png
node evaluation/evaluate.mjs go-compass --reference target.png --index 0
~~~
