# phenostacks

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `phenostacks` · **Anchor** `9b504f65c00c-p006-ad259e113e:1`

PhenoStacks: Cross-Sectional Cohort Phenotype Comparison Visualizations, p. 6, Fig. 5, panel 左侧患者组

**Drawing source**  [PhenoGlyph.vue](../../../dataset/glyphs/pheno/PhenoGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "observation": "present"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py phenostacks --example public.png
python evaluation/evaluate.py phenostacks --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/phenostacks.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
