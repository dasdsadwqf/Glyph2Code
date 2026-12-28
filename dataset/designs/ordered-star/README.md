# ordered-star

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ordered-star` · **Catalog anchor** `84cafdc7cb3b-p017-1745f0cb68:1`

Quality Metrics for Information Visualization, p. 17, Fig. 16

**Drawing source**  [OrderedStarGlyph.vue](../_shared/ordered-star/OrderedStarGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ordered-star --example public.png
node evaluation/evaluate.mjs ordered-star --reference target.png --index 0
~~~
