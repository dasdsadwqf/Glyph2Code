# component-membership

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/component-membership/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `component-membership` · **Catalog anchor** `9a6ebccb3ce4-p002-bdc6e67809:1`

Pie Chart Glyph Visualization of Uncertain Connected Components, p. 2, Fig. 1, panel b

**Drawing source**  [ComponentPieGlyph.vue](ComponentPieGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "slices": [
    {
      "weight": 5,
      "color": "#dcdcdc"
    },
    {
      "weight": 1,
      "color": "#53fa0d"
    }
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs component-membership --example public.png
node evaluation/evaluate.mjs component-membership --reference target.png --index 0
~~~
