# acoustic-c50

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `acoustic-c50` · **Anchor** `e1db29e73470-p005-b2cbe52849:1`

Listener-based Analysis of Surface Importance for Acoustic Metrics, p. 5, Fig. 5, panel 左侧阈值示例

**Drawing source**  [ClarityGlyph.vue](../../../dataset/glyphs/clarity/ClarityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "earlyEnergy": 116.817,
  "lateEnergy": 31.941
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py acoustic-c50 --example public.png
python evaluation/evaluate.py acoustic-c50 --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/acoustic-c50.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
