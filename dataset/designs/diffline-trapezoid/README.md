# diffline-trapezoid

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `diffline-trapezoid` · **Catalog anchor** `e84a73c4bfe0-p008-30d356d3e2:12`

Visual Assessment of Alleged Plagiarism Cases, p. 8, Fig. 5, panel b

**Drawing source**  [DifflineGlyph.vue](../_shared/diffline/DifflineGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sourceLength": 42.40552520751953,
  "targetLength": null
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs diffline-trapezoid --example public.png
node evaluation/evaluate.mjs diffline-trapezoid --reference target.png --index 0
~~~
