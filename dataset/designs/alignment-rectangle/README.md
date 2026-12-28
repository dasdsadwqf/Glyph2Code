# alignment-rectangle

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/alignment-rectangle/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `alignment-rectangle` · **Reference source** `9ae785ea6148-p002-a6f35e4979:99` · **Catalog anchor** `9ae785ea6148-p002-a6f35e4979:11`

A Topologically-Informed Hyperstreamline Seeding Method for Alignment Tensor Fields, p. 2, Fig. 1, panel 1(b), existing component 99

**Drawing source**  [AlignmentProjectedPrismGlyph.vue](AlignmentProjectedPrismGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 45.0,
  "length": 27.87,
  "width": 13.73,
  "color": "#00feea"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs alignment-rectangle --example public.png
node evaluation/evaluate.mjs alignment-rectangle --reference target.png --index 0
~~~
