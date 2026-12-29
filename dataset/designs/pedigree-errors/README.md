# pedigree-errors

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/pedigree-errors/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `pedigree-errors` · **Catalog anchor** `6730780186f1-p008-9ad7123bfc:1`

Visualising Errors in Animal Pedigree Genotype Data, p. 8, Fig. 8

**Drawing source**  [PedigreeErrorsGlyph.vue](PedigreeErrorsGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs pedigree-errors --example public.png
node evaluation/evaluate.mjs pedigree-errors --reference target.png --index 0
~~~
