# pedigree-errors

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/pedigree-errors/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `pedigree-errors` · **Catalog anchor** `6730780186f1-p008-9ad7123bfc:1`

Visualising Errors in Animal Pedigree Genotype Data, p. 8, Fig. 8

**Drawing source**  [PedigreeErrorsGlyph.vue](PedigreeErrorsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs pedigree-errors --example public.png
node evaluation/evaluate.mjs pedigree-errors --reference target.png --index 0
~~~
