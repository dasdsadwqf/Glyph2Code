# suggestive-neighbors

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `suggestive-neighbors` · **Anchor** `8aa55e1e4202-p005-44fe262b0c:1`

Structure-Based Suggestive Exploration: A New Approach for Effective Exploration of Large Networks, p. 5, Fig. 5

**Drawing source**  [SuggestiveGlyph.vue](../../../dataset/glyphs/suggestive/SuggestiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "unexplored": 0.0,
  "status": "previous"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py suggestive-neighbors --example public.png
python evaluation/evaluate.py suggestive-neighbors --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/suggestive-neighbors.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
