# axi-aster

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/axi-aster/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `axi-aster` · **Catalog anchor** `277666c79e19-p006-ae975e84e4:1`

AxiSketcher: Interactive Nonlinear Axis Mapping of Visualizations through User Drawings, p. 6, Fig. 4

**Drawing source**  [AxiAsterGlyph.vue](AxiAsterGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "recordId": "benchmark-sample",
  "fields": {
    "dimension1": 50.4400998471612,
    "dimension2": 50.85987842492008,
    "dimension3": 28.086155903841693,
    "dimension4": 75.46820958389499,
    "dimension5": 99.77761992967974
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs axi-aster --example public.png
node evaluation/evaluate.mjs axi-aster --reference target.png --index 0
~~~
