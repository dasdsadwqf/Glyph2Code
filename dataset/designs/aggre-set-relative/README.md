# aggre-set-relative

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/aggre-set-relative/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `aggre-set-relative` · **Catalog anchor** `1c5c5efea99e-p004-ce8f2eb401:1`

AggreSet: Rich and Scalable Set Exploration using Visualizations of Element Aggregations, p. 4, Fig. 5, panel 相对模式矩阵

**Drawing source**  [AggreSetGlyph.vue](../_shared/aggre-set/AggreSetGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "intersection": 90,
  "selected": 20,
  "topSize": 491,
  "rightSize": 530
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs aggre-set-relative --example public.png
node evaluation/evaluate.mjs aggre-set-relative --reference target.png --index 0
~~~
