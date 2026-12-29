# medchem

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/medchem/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `medchem` · **Catalog anchor** `adf9f1706e1d-p005-88d1d45737:1`

MedChemLens: An Interactive Visual Tool to Support Direction Selection in Interdisciplinary Experimental Research of Medicinal Chemistry, p. 5, Fig. 3, panel 3(A)

**Drawing source**  [MedChemGlyph.vue](MedChemGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "segments": 3,
  "coreColor": "#ea8778"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs medchem --example public.png
node evaluation/evaluate.mjs medchem --reference target.png --index 0
~~~
