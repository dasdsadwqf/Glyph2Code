# vci-transition

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `vci-transition` · **Anchor** `7dbbc70f8848-p007-6c14cae6c1:1`

Voronoi Cell Interface-Based Parameter Sensitivity Analysis for Labeled Samples, p. 7, Fig. 10

**Drawing source**  [VciTransitionGlyph.vue](../../../dataset/glyphs/vci-transition/VciTransitionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "signedComponents": [
    0.0035245961143553716,
    0.003054422399865042,
    -0.00035375578599346566,
    -0.0020456044045507613
  ],
  "distanceHundredths": 29
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py vci-transition --example public.png
python evaluation/evaluate.py vci-transition --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/vci-transition.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
