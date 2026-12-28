# bivariate-d2

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `bivariate-d2` · **Catalog anchor** `f808b556a873-p006-4729dadecb:176`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 6, Fig. 4, panel d2，第 1 行第 1 列

**Drawing source**  [BivariateGlyph.vue](../_shared/bivariate/BivariateGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "d1": 0,
  "d2": 4
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs bivariate-d2 --example public.png
node evaluation/evaluate.mjs bivariate-d2 --reference target.png --index 0
~~~
