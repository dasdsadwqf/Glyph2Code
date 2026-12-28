# poem-vowel-grid

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `poem-vowel-grid` · **Anchor** `9824dd305a54-p005-6b84545d5b:1`

Rule-based Visual Mappings - with a Case Study on Poetry Visualization, p. 5, Fig. Figure 2, panel b

**Drawing source**  [PoemVowelGridGlyph.vue](../../../dataset/glyphs/poem-vowel-grid/PoemVowelGridGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "current": {
      "frontness": 0,
      "height": 0,
      "rounded": true
    },
    "previous": null
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py poem-vowel-grid --example public.png
python evaluation/evaluate.py poem-vowel-grid --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/poem-vowel-grid.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
