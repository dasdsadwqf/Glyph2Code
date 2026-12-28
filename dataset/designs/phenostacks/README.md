# phenostacks

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `phenostacks` · **Catalog anchor** `9b504f65c00c-p006-ad259e113e:1`

PhenoStacks: Cross-Sectional Cohort Phenotype Comparison Visualizations, p. 6, Fig. 5, panel 左侧患者组

**Drawing source**  [PhenoGlyph.vue](../../glyphs/pheno/PhenoGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "observation": "present"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py phenostacks --example public.png
python evaluation/evaluate.py phenostacks --reference target.png --index 0
~~~
