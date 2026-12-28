# poetry-transition

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `poetry-transition` · **Anchor** `65c555fb304b-p003-a4ae973b81:13`

Comparing Three Designs of Macro-Glyphs for Poetry Visualization, p. 3, Fig. 2, panel c

**Drawing source**  [PoetryTransitionGlyph.vue](../../../dataset/glyphs/poetry-transition/PoetryTransitionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mode": "turbulence",
  "vowels": [
    {
      "frontness": 2,
      "height": 0,
      "rounded": false
    },
    {
      "frontness": 1,
      "height": 1,
      "rounded": true
    },
    {
      "frontness": 2,
      "height": 2,
      "rounded": true
    },
    {
      "frontness": 1,
      "height": 2,
      "rounded": false
    }
  ],
  "phase": 1.47
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py poetry-transition --example public.png
python evaluation/evaluate.py poetry-transition --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/poetry-transition.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
