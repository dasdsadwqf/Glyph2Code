# westin-ellipsoid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/westin-ellipsoid/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `westin-ellipsoid` · **Catalog anchor** `9ae785ea6148-p004-9557cdaffc:1`

A Topologically-Informed Hyperstreamline Seeding Method for Alignment Tensor Fields, p. 4, Fig. 3, panel 参数网格第 1 行第 6 列

**Drawing source**  [AlignmentEllipsoidGlyph.vue](AlignmentEllipsoidGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0,
  "planar": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs westin-ellipsoid --example public.png
node evaluation/evaluate.mjs westin-ellipsoid --reference target.png --index 0
~~~
