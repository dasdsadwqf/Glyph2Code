# wildfire-flame

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `wildfire-flame` · **Anchor** `71cb92cf8952-p009-9825a97634:1`

The Language of Infographics: Toward Understanding Conceptual Metaphor Use in Scientific Storytelling, p. 9, Fig. 8, panel b

**Drawing source**  [WildfireFigure8Scoped.vue](../../../dataset/glyphs/wildfire-flame/WildfireFigure8Scoped.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 140
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py wildfire-flame --example public.png
python evaluation/evaluate.py wildfire-flame --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/wildfire-flame.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
