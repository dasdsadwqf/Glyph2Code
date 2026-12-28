# qlens-condition

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `qlens-condition` · **Anchor** `901a0b30b898-p006-a1ddabe65d:1`

QLens: Visual Analytics of MUlti-step Problem-solving Behaviors for Improving Question Design, p. 6, Fig. 7, panel a

**Drawing source**  [QLensConditionGlyph.vue](../../../dataset/glyphs/q-lens-condition/QLensConditionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "widthPx": 102.0,
  "toneFractions": [
    1.0,
    0.0,
    0.0,
    0.0
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py qlens-condition --example public.png
python evaluation/evaluate.py qlens-condition --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/qlens-condition.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
