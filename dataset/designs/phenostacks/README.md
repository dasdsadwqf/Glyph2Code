# phenostacks

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/phenostacks/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `phenostacks` · **Catalog anchor** `9b504f65c00c-p006-ad259e113e:1`

PhenoStacks: Cross-Sectional Cohort Phenotype Comparison Visualizations, p. 6, Fig. 5, panel 左侧患者组

**Drawing source**  [PhenoGlyph.vue](PhenoGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "observation": "present"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs phenostacks --example public.png
node evaluation/evaluate.mjs phenostacks --reference target.png --index 0
~~~
