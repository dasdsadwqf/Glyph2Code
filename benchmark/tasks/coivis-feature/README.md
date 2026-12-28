# coivis-feature

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `coivis-feature` · **Anchor** `9333e7490f9e-p009-0f1ab9664f:1`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 9, Fig. 3

**Drawing source**  [CoiVisGlyph.vue](../../../dataset/glyphs/coi-vis/CoiVisGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "features": [
    {
      "kind": "attention",
      "width": 11.5,
      "color": "#ff5000",
      "value": 0.6261,
      "center": [
        6.3,
        4.0
      ]
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py coivis-feature --example public.png
python evaluation/evaluate.py coivis-feature --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/coivis-feature.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
