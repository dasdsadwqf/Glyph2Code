# pedigree-errors

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `pedigree-errors` · **Anchor** `6730780186f1-p008-9ad7123bfc:1`

Visualising Errors in Animal Pedigree Genotype Data, p. 8, Fig. 8

**Drawing source**  [PedigreeErrorsGlyph.vue](../../../dataset/glyphs/pedigree-errors/PedigreeErrorsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": {
    "mode": "display",
    "count": 9,
    "grades": {
      "sire": "few",
      "novel": "zero",
      "dam": "few"
    }
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py pedigree-errors --example public.png
python evaluation/evaluate.py pedigree-errors --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/pedigree-errors.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
