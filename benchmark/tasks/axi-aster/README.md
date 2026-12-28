# axi-aster

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `axi-aster` · **Anchor** `277666c79e19-p006-ae975e84e4:1`

AxiSketcher: Interactive Nonlinear Axis Mapping of Visualizations through User Drawings, p. 6, Fig. 4

**Drawing source**  [AxiAsterGlyph.vue](../../../dataset/glyphs/axi-aster/AxiAsterGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py axi-aster --example public.png
python evaluation/evaluate.py axi-aster --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/axi-aster.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
