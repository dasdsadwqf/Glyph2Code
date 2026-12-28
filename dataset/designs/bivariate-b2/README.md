# bivariate-b2

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/bivariate-b2/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `bivariate-b2` · **Catalog anchor** `f808b556a873-p006-4729dadecb:126`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 6, Fig. 4, panel b2，第 1 行第 1 列

**Drawing source**  [BivariateGlyph.vue](../_shared/bivariate/BivariateGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "d1": 0,
  "d2": 4
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs bivariate-b2 --example public.png
node evaluation/evaluate.mjs bivariate-b2 --reference target.png --index 0
~~~
