# text-genetics-status

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `text-genetics-status` · **Anchor** `ad48e1cd166f-p005-16335332e5:1`

Visualizing a Thinker's Life, p. 5, Fig. 2, panel c

**Drawing source**  [TextGeneticsGlyph.vue](../../../dataset/glyphs/text-genetics/TextGeneticsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "hits": [
    0.785714
  ],
  "essentials": [
    0.071429,
    0.214286,
    0.5,
    0.642857,
    0.928571
  ],
  "status": "match"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py text-genetics-status --example public.png
python evaluation/evaluate.py text-genetics-status --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/text-genetics-status.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
