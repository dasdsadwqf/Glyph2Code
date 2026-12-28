# westin-ellipsoid

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `westin-ellipsoid` · **Catalog anchor** `9ae785ea6148-p004-9557cdaffc:1`

A Topologically-Informed Hyperstreamline Seeding Method for Alignment Tensor Fields, p. 4, Fig. 3, panel 参数网格第 1 行第 6 列

**Drawing source**  [AlignmentEllipsoidGlyph.vue](../../glyphs/alignment-ellipsoid/AlignmentEllipsoidGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0,
  "planar": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py westin-ellipsoid --example public.png
python evaluation/evaluate.py westin-ellipsoid --reference target.png --index 0
~~~
