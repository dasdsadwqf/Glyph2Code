# diffline-rectangular

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/diffline-rectangular/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `diffline-rectangular` · **Catalog anchor** `e84a73c4bfe0-p008-30d356d3e2:1`

Visual Assessment of Alleged Plagiarism Cases, p. 8, Fig. 5, panel a

**Drawing source**  [DifflineGlyph.vue](../_shared/diffline/DifflineGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "sourceLength": 42.55165100097656,
  "targetLength": null
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs diffline-rectangular --example public.png
node evaluation/evaluate.mjs diffline-rectangular --reference target.png --index 0
~~~
