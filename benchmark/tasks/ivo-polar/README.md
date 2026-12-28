# ivo-polar

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ivo-polar` · **Anchor** `573ce6eff8d4-p007-6eabbef641:1`

Towards Utilizing GPUs in Information Visualization: A Model and Implementation of Image-Space Operations, p. 7, Fig. 11

**Drawing source**  [IvoPolarGlyph.vue](../../../dataset/glyphs/ivo-polar/IvoPolarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    228,
    0,
    196,
    29
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ivo-polar --example public.png
python evaluation/evaluate.py ivo-polar --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ivo-polar.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
