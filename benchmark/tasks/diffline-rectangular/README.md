# diffline-rectangular

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `diffline-rectangular` · **Anchor** `e84a73c4bfe0-p008-30d356d3e2:1`

Visual Assessment of Alleged Plagiarism Cases, p. 8, Fig. 5, panel a

**Drawing source**  [DifflineGlyph.vue](../../../dataset/glyphs/diffline/DifflineGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sourceLength": 42.55165100097656,
  "targetLength": null
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py diffline-rectangular --example public.png
python evaluation/evaluate.py diffline-rectangular --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/diffline-rectangular.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
