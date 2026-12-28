# edit-handle

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `edit-handle` · **Anchor** `b732dd9dbce3-p005-7d8eac9ce4:1`

Sketching Uncertainty into Simulations, p. 5, Fig. 6, panel a

**Drawing source**  [EditHandleGlyph.vue](../../../dataset/glyphs/edit-handle/EditHandleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "shift": [
    0,
    0
  ],
  "rateScale": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py edit-handle --example public.png
python evaluation/evaluate.py edit-handle --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/edit-handle.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
