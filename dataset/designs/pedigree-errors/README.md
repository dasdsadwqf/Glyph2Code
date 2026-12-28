# pedigree-errors

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `pedigree-errors` · **Catalog anchor** `6730780186f1-p008-9ad7123bfc:1`

Visualising Errors in Animal Pedigree Genotype Data, p. 8, Fig. 8

**Drawing source**  [PedigreeErrorsGlyph.vue](../../glyphs/pedigree-errors/PedigreeErrorsGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py pedigree-errors --example public.png
python evaluation/evaluate.py pedigree-errors --reference target.png --index 0
~~~
