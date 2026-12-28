# ecomp-pie

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ecomp-pie/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ecomp-pie` · **Catalog anchor** `5d3d2a4a7dea-p003-fab444f0dd:1`

Towards Easy Comparison of Local Businesses Using Online Reviews, p. 3, Fig. 1

**Drawing source**  [ECompSummaryReference.vue](../_shared/ecomp-bars/ECompSummaryReference.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "ratings": [
    2,
    7,
    8,
    6,
    47
  ],
  "priceLevel": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ecomp-pie --example public.png
node evaluation/evaluate.mjs ecomp-pie --reference target.png --index 0
~~~
