# medchem

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `medchem` · **Anchor** `adf9f1706e1d-p005-88d1d45737:1`

MedChemLens: An Interactive Visual Tool to Support Direction Selection in Interdisciplinary Experimental Research of Medicinal Chemistry, p. 5, Fig. 3, panel 3(A)

**Drawing source**  [MedChemGlyph.vue](../../../dataset/glyphs/med-chem/MedChemGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "segments": 3,
  "coreColor": "#ea8778"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py medchem --example public.png
python evaluation/evaluate.py medchem --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/medchem.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
