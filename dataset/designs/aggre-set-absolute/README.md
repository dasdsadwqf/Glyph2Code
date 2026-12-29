# aggre-set-absolute

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/aggre-set-absolute/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `aggre-set-absolute` · **Catalog anchor** `1c5c5efea99e-p005-b6ad4c688f:1`

AggreSet: Rich and Scalable Set Exploration using Visualizations of Element Aggregations, p. 5, Fig. 6, panel left

**Drawing source**  [AggreSetGlyph.vue](../_shared/aggre-set/AggreSetGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "intersection": 9,
  "selected": 0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs aggre-set-absolute --example public.png
node evaluation/evaluate.mjs aggre-set-absolute --reference target.png --index 0
~~~
