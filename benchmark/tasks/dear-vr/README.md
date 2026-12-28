# dear-vr

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dear-vr` · **Anchor** `43f838d0788a-p001-d373b58f04:37`

Dear Pictograph: Investigating the Role of Personalization and Immersion for Consuming and Enjoying Visualizations, p. 1, Fig. 1

**Drawing source**  [PublishedDearVrGlyph.vue](../../../dataset/glyphs/published-dear-vr/PublishedDearVrGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mood": "negative"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dear-vr --example public.png
python evaluation/evaluate.py dear-vr --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dear-vr.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
