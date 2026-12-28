# prism-attribution

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `prism-attribution` · **Anchor** `9e405da74c0f-p005-05fcc3c788:1`

PrismBreak: Exploration of Multi-Dimensional Mixture Models, p. 5, Fig. 4

**Drawing source**  [PrismAttributionGlyph.vue](../../../dataset/glyphs/prism-attribution/PrismAttributionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coefficients": [
    0,
    1,
    0,
    0,
    0,
    0,
    0,
    0,
    0
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py prism-attribution --example public.png
python evaluation/evaluate.py prism-attribution --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/prism-attribution.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
