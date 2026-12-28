# protego-segments

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `protego-segments` · **Anchor** `cfd88a92cfce-p004-53afe8a1d0:1`

ProtEGOnist: Visual Analysis of Interactions in Small World Networks Using Ego-graphs, p. 4, Fig. 2, panel a

**Drawing source**  [ProtegoGlyph.vue](../../../dataset/glyphs/protego/ProtegoGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "relativeSize": 1.0,
  "innerDegrees": [
    0.911294,
    0.705817,
    0.76237,
    0.780452,
    0.736075,
    0.665528,
    0.911294
  ],
  "outerDegrees": [
    0.80666,
    0.674774,
    0.689468,
    0.650461,
    0.679647,
    0.637912,
    0.608975,
    0.526577,
    0.420019,
    0.911294
  ],
  "focus": true
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py protego-segments --example public.png
python evaluation/evaluate.py protego-segments --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/protego-segments.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
