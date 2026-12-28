# dataink-dog

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataink-dog` · **Anchor** `c165ad1393ab-p007-b35f0bd971:1`

DataInk: Direct and Creative Data-Oriented Drawing, p. 7, Fig. 10, panel 项目窗 :1，原生锚点 (469, 392)

**Drawing source**  [DataInkDogGlyph.vue](../../../dataset/glyphs/data-ink-dog/DataInkDogGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coat": "tan",
  "leash": "black"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataink-dog --example public.png
python evaluation/evaluate.py dataink-dog --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dataink-dog.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
