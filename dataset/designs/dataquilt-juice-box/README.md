# dataquilt-juice-box

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-juice-box` · **Catalog anchor** `bac1fe61d714-p008-cc865b9afd:19`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 8, Fig. 10, panel right

**Drawing source**  [DataQuiltCalorieBoxGlyph.vue](../../glyphs/dataquilt-juice-box/DataQuiltCalorieBoxGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "normalizedCalories": 0.56,
  "juiceId": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataquilt-juice-box --example public.png
python evaluation/evaluate.py dataquilt-juice-box --reference target.png --index 0
~~~
