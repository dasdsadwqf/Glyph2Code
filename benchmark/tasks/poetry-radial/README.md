# poetry-radial

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `poetry-radial` · **Anchor** `65c555fb304b-p003-a4ae973b81:1`

Comparing Three Designs of Macro-Glyphs for Poetry Visualization, p. 3, Fig. 2, panel a

**Drawing source**  [PoetryRadialGlyph.vue](../../../dataset/glyphs/poetry-radial/PoetryRadialGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "vowels": [
    {
      "frontness": 2,
      "height": 2,
      "rounded": false
    },
    {
      "frontness": 2,
      "height": 0,
      "rounded": false
    },
    {
      "frontness": 1,
      "height": 1,
      "rounded": false
    },
    {
      "frontness": 2,
      "height": 0,
      "rounded": false
    },
    {
      "frontness": 1,
      "height": 1,
      "rounded": false
    },
    {
      "frontness": 1,
      "height": 1,
      "rounded": false
    },
    {
      "frontness": 2,
      "height": 2,
      "rounded": false
    },
    {
      "frontness": 0,
      "height": 0,
      "rounded": true
    }
  ],
  "mode": "height-color"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py poetry-radial --example public.png
python evaluation/evaluate.py poetry-radial --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/poetry-radial.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
