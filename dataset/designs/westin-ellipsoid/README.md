# westin-ellipsoid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/westin-ellipsoid/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `westin-ellipsoid` · **Catalog anchor** `9ae785ea6148-p004-9557cdaffc:1`

A Topologically-Informed Hyperstreamline Seeding Method for Alignment Tensor Fields, p. 4, Fig. 3, panel parameter grid row 1, column 6

**Drawing source**  [AlignmentEllipsoidGlyph.vue](AlignmentEllipsoidGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "linear": 0,
  "planar": 1
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs westin-ellipsoid --example public.png
node evaluation/evaluate.mjs westin-ellipsoid --reference target.png --index 0
~~~
