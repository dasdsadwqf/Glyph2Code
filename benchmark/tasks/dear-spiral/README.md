# dear-spiral

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dear-spiral` · **Anchor** `43f838d0788a-p001-d373b58f04:1`

Dear Pictograph: Investigating the Role of Personalization and Immersion for Consuming and Enjoying Visualizations, p. 1, Fig. 1

**Drawing source**  [PublishedDearSpiralGlyph.vue](../../../dataset/glyphs/published-dear-spiral/PublishedDearSpiralGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mood": "negative"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dear-spiral --example public.png
python evaluation/evaluate.py dear-spiral --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dear-spiral.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
