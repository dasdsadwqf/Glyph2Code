# phenostacks

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/phenostacks/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `phenostacks` · **Catalog anchor** `9b504f65c00c-p006-ad259e113e:1`

PhenoStacks: Cross-Sectional Cohort Phenotype Comparison Visualizations, p. 6, Fig. 5, panel left patient group

**Drawing source**  [PhenoGlyph.vue](PhenoGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "observation": "present"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs phenostacks --example public.png
node evaluation/evaluate.mjs phenostacks --reference target.png --index 0
~~~
