# sbss-kernel

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `sbss-kernel` · **Anchor** `89e6215af2b0-p008-905b883dd5:2`

Data Type Agnostic Visual Sensitivity Analysis, p. 8, Fig. 10

**Drawing source**  [ScoredSbssKernelGlyph.vue](../../../dataset/glyphs/sbss-kernel/ScoredSbssKernelGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "printed-minimum-2",
    "innerRadiusKm": 0,
    "outerRadiusKm": 50
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py sbss-kernel --example public.png
python evaluation/evaluate.py sbss-kernel --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/sbss-kernel.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
