# bivariate-b2

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/bivariate-b2/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `bivariate-b2` · **Catalog anchor** `f808b556a873-p006-4729dadecb:126`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 6, Fig. 4, panel b2, row 1, column 1

**Drawing source**  [BivariateGlyph.vue](../_shared/bivariate/BivariateGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "d1": 0,
  "d2": 4
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs bivariate-b2 --example public.png
node evaluation/evaluate.mjs bivariate-b2 --reference target.png --index 0
~~~
