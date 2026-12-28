# on-tube-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/on-tube-star/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `on-tube-star` · **Catalog anchor** `16018ef1fa26-p003-cb7703b97a:6`

On-Tube Attribute Visualization for Multivariate Trajectory Data, p. 3, Fig. 2

**Drawing source**  [OnTubeGlyph.vue](../_shared/on-tube/OnTubeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.942774,
    0.392916,
    0.842651,
    0.530132,
    0.76276
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs on-tube-star --example public.png
node evaluation/evaluate.mjs on-tube-star --reference target.png --index 0
~~~
