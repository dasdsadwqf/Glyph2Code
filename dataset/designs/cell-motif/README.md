# cell-motif

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cell-motif/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cell-motif` · **Catalog anchor** `6c2217e04b80-p008-57c9e240ba:5`

ImaCytE: Visual Exploration of Cellular Micro-Environments for Imaging Mass Cytometry Data, p. 8, Fig. 10, panel d

**Drawing source**  [CellMotifGlyph.vue](CellMotifGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "occurrence": 2.140316,
  "phenotypes": [
    {
      "name": "Phenotype 1",
      "mean": 0.353472,
      "deviation": 0.206944,
      "cutoutInset": 7.25,
      "color": "#1977b4"
    },
    {
      "name": "Phenotype 2",
      "mean": 0.646528,
      "deviation": 0.214583,
      "cutoutInset": 4.75,
      "color": "#269f48"
    }
  ],
  "significance": {
    "contrast": 0.6,
    "size": 89,
    "corner": [
      359,
      9
    ]
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cell-motif --example public.png
node evaluation/evaluate.mjs cell-motif --reference target.png --index 0
~~~
