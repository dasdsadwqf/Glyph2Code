# baobab-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `baobab-node` · **Anchor** `8070aad398c5-p008-f89d2e3d97:1`

BaobabView: Interactive construction and analysis of decision trees, p. 8, Fig. 11

**Drawing source**  [BaobabGlyph.vue](../../../dataset/glyphs/baobab/BaobabGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "distribution": null,
  "weights": [
    0.13978,
    0.15054,
    0.13978,
    0.11828,
    0.16129,
    0.15054,
    0.13978
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py baobab-node --example public.png
python evaluation/evaluate.py baobab-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/baobab-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
