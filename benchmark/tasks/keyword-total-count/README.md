# keyword-total-count

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `keyword-total-count` · **Anchor** `fbd986c71641-p007-b407efe7a1:2`

Visualization as Seen through its Research Paper Keywords, p. 7, Fig. Table 6

**Drawing source**  [KeywordTrendGlyph.vue](../../../dataset/glyphs/keyword-trend/KeywordTrendGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 175
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py keyword-total-count --example public.png
python evaluation/evaluate.py keyword-total-count --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/keyword-total-count.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
