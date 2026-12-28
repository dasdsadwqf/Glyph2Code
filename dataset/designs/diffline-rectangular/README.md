# diffline-rectangular

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/diffline-rectangular/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `diffline-rectangular` · **Catalog anchor** `e84a73c4bfe0-p008-30d356d3e2:1`

Visual Assessment of Alleged Plagiarism Cases, p. 8, Fig. 5, panel a

**Drawing source**  [DifflineGlyph.vue](../_shared/diffline/DifflineGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sourceLength": 42.55165100097656,
  "targetLength": null
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs diffline-rectangular --example public.png
node evaluation/evaluate.mjs diffline-rectangular --reference target.png --index 0
~~~
