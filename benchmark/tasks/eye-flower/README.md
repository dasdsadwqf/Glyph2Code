# eye-flower

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

This example uses source artwork. [Restore it locally](../../../PROTOCOL.md#local-artwork) with your own document.

**Design** `eye-flower` · **Anchor** `091e4e05570d-p002-8c63a7d821:1`

Active Gaze Labeling: Visualization for Trust Building, p. 2, Fig. 1

**Drawing source**  [EyeFlowerGlyph.vue](../../../dataset/glyphs/eye-flower/EyeFlowerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "confidence": [
    0.2784,
    0.102,
    0.2405,
    0.0602,
    0.0,
    0.0,
    0.0,
    0.0649,
    0.2517
  ],
  "threshold": 0.02,
  "rotation": 0.074,
  "innerMode": "clipped"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py eye-flower --papers /path/to/private-copies --example public.png
python evaluation/evaluate.py eye-flower --papers /path/to/private-copies --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/eye-flower.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
