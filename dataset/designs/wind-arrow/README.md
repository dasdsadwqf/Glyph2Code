# wind-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/wind-arrow/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `wind-arrow` · **Catalog anchor** `4af1c4d354fc-p020-5f862c14bb:9`

Glyphs for visualizing uncertainty in vector fields, p. 20, Fig. 19, panel item crop in panel :9

**Drawing source**  [WindGlyph.vue](../_shared/wind/WindGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "east": 0.09205509265774392,
    "north": -1.0497475724914165
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs wind-arrow --example public.png
node evaluation/evaluate.mjs wind-arrow --reference target.png --index 0
~~~
