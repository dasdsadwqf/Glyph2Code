# maguire-process

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `maguire-process` · **Anchor** `f808b556a873-p005-4e4212dc0c:6`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 5, Fig. 3

**Drawing source**  [MaguireWorkflowGlyph.vue](../../../dataset/glyphs/maguire-workflow/MaguireWorkflowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "preset": "vitro-comparison-population"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py maguire-process --example public.png
python evaluation/evaluate.py maguire-process --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/maguire-process.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
