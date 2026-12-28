# keywordmap-rank

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `keywordmap-rank` · **Anchor** `5e7c6b1d2075-p008-b58e259432:1`

KeywordMap: Attention-based Visual Exploration for Keyword Analysis, p. 8, Fig. 6, panel A

**Drawing source**  [KeywordMapGlyph.vue](../../../dataset/glyphs/keyword-map/KeywordMapGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "ranks": [
    0.18645444960821744,
    0.9648792692185226,
    0.8212650717325513
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py keywordmap-rank --example public.png
python evaluation/evaluate.py keywordmap-rank --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/keywordmap-rank.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
