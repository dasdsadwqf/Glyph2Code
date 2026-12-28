# ordered-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ordered-star/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ordered-star` · **Catalog anchor** `84cafdc7cb3b-p017-1745f0cb68:1`

Quality Metrics for Information Visualization, p. 17, Fig. 16

**Drawing source**  [OrderedStarGlyph.vue](../_shared/ordered-star/OrderedStarGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ordered-star --example public.png
node evaluation/evaluate.mjs ordered-star --reference target.png --index 0
~~~
