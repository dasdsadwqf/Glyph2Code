# text-genetics-search

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `text-genetics-search` · **Anchor** `ad48e1cd166f-p005-c01f0c8160:1`

Visualizing a Thinker's Life, p. 5, Fig. 3, panel a

**Drawing source**  [TextGeneticsGlyph.vue](../../../dataset/glyphs/text-genetics/TextGeneticsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "hits": [
    0.071429
  ],
  "mode": "fade"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py text-genetics-search --example public.png
python evaluation/evaluate.py text-genetics-search --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/text-genetics-search.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
