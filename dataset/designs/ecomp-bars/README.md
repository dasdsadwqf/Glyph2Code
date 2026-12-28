# ecomp-bars

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ecomp-bars/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ecomp-bars` · **Catalog anchor** `5d3d2a4a7dea-p004-223400be3c:2`

Towards Easy Comparison of Local Businesses Using Online Reviews, p. 4, Fig. 2, panel b

**Drawing source**  [ECompSummaryReference.vue](../_shared/ecomp-bars/ECompSummaryReference.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.46263008514664156,
    0.3077893409019237,
    0.5064648375906654,
    0.3686534216335542,
    0.7360454115421003
  ],
  "meanPosition": 0.6991994876721102,
  "priceLevel": 2
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ecomp-bars --example public.png
node evaluation/evaluate.mjs ecomp-bars --reference target.png --index 0
~~~
