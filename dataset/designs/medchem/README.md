# medchem

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `medchem` · **Catalog anchor** `adf9f1706e1d-p005-88d1d45737:1`

MedChemLens: An Interactive Visual Tool to Support Direction Selection in Interdisciplinary Experimental Research of Medicinal Chemistry, p. 5, Fig. 3, panel 3(A)

**Drawing source**  [MedChemGlyph.vue](MedChemGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "segments": 3,
  "coreColor": "#ea8778"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs medchem --example public.png
node evaluation/evaluate.mjs medchem --reference target.png --index 0
~~~
