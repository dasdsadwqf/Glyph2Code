# hoopinsight-shot

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hoopinsight-shot` · **Anchor** `21d5e59ba400-p005-f96d65e90e:1`

HoopInSight: Analyzing and Comparing Basketball Shooting Performance Through Visualization, p. 5, Fig. 4, panel a

**Drawing source**  [HoopInsightShotGlyph.vue](../../../dataset/glyphs/hoop-insight-shot/HoopInsightShotGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "before": {
      "regionAttempts": 40,
      "allAttempts": 94,
      "madeTwo": 27,
      "madeThree": 3
    },
    "after": {
      "regionAttempts": 49,
      "allAttempts": 70,
      "madeTwo": 15,
      "madeThree": 26
    }
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hoopinsight-shot --example public.png
python evaluation/evaluate.py hoopinsight-shot --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hoopinsight-shot.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
