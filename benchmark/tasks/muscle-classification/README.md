# muscle-classification

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `muscle-classification` · **Anchor** `f5740d4a1fc2-p004-3557cc8d35:1`

Context-aware Volume Modeling of Skeletal Muscles, p. 4, Fig. 3, panel a，固定窗 1

**Drawing source**  [MuscleClassificationGlyph.vue](../../../dataset/glyphs/muscle-classification/MuscleClassificationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "label": "triangle"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py muscle-classification --example public.png
python evaluation/evaluate.py muscle-classification --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/muscle-classification.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
