# ecomp-pie

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ecomp-pie` · **Catalog anchor** `5d3d2a4a7dea-p003-fab444f0dd:1`

Towards Easy Comparison of Local Businesses Using Online Reviews, p. 3, Fig. 1

**Drawing source**  [ECompSummaryReference.vue](../_shared/ecomp-bars/ECompSummaryReference.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ecomp-pie --example public.png
node evaluation/evaluate.mjs ecomp-pie --reference target.png --index 0
~~~
