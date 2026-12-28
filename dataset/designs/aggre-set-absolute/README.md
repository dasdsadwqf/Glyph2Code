# aggre-set-absolute

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/aggre-set-absolute/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `aggre-set-absolute` · **Catalog anchor** `1c5c5efea99e-p005-b6ad4c688f:1`

AggreSet: Rich and Scalable Set Exploration using Visualizations of Element Aggregations, p. 5, Fig. 6, panel left

**Drawing source**  [AggreSetGlyph.vue](../_shared/aggre-set/AggreSetGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "intersection": 9,
  "selected": 0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs aggre-set-absolute --example public.png
node evaluation/evaluate.mjs aggre-set-absolute --reference target.png --index 0
~~~
