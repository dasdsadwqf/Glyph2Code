# axi-aster

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `axi-aster` · **Catalog anchor** `277666c79e19-p006-ae975e84e4:1`

AxiSketcher: Interactive Nonlinear Axis Mapping of Visualizations through User Drawings, p. 6, Fig. 4

**Drawing source**  [AxiAsterGlyph.vue](AxiAsterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs axi-aster --example public.png
node evaluation/evaluate.mjs axi-aster --reference target.png --index 0
~~~
