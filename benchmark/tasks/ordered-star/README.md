# ordered-star

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ordered-star` · **Anchor** `84cafdc7cb3b-p017-1745f0cb68:1`

Quality Metrics for Information Visualization, p. 17, Fig. 16

**Drawing source**  [OrderedStarGlyph.vue](../../../dataset/glyphs/ordered-star/OrderedStarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.9779532163457728,
    0.46035091012900775,
    0.9115205175733883,
    0.19462366939964681,
    0.7194430365001245,
    0.40286766653245754
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ordered-star --example public.png
python evaluation/evaluate.py ordered-star --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ordered-star.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
