# wind-arrow

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `wind-arrow` · **Anchor** `4af1c4d354fc-p020-5f862c14bb:9`

Glyphs for visualizing uncertainty in vector fields, p. 20, Fig. 19, panel 图板中的项目窗 :9

**Drawing source**  [WindGlyph.vue](../../../dataset/glyphs/wind/WindGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "east": 0.09205509265774392,
    "north": -1.0497475724914165
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py wind-arrow --example public.png
python evaluation/evaluate.py wind-arrow --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/wind-arrow.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
