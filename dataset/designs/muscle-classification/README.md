# muscle-classification

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `muscle-classification` · **Catalog anchor** `f5740d4a1fc2-p004-3557cc8d35:1`

Context-aware Volume Modeling of Skeletal Muscles, p. 4, Fig. 3, panel a，固定窗 1

**Drawing source**  [MuscleClassificationGlyph.vue](../../glyphs/muscle-classification/MuscleClassificationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "label": "triangle"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py muscle-classification --example public.png
python evaluation/evaluate.py muscle-classification --reference target.png --index 0
~~~
