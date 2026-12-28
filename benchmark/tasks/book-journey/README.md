# book-journey

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `book-journey` · **Anchor** `ad7072910898-p007-a4e4fb2ed4:1`

Visualizing Historical Book Trade Data: An Iterative Design Study with Close Collaboration with Domain Experts, p. 7, Fig. 5, panel 上半部

**Drawing source**  [BookJourneyGlyph.vue](../../../dataset/glyphs/book-journey/BookJourneyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "stage": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py book-journey --example public.png
python evaluation/evaluate.py book-journey --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/book-journey.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
