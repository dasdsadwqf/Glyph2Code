# ecomp-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ecomp-star/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ecomp-star` · **Catalog anchor** `5d3d2a4a7dea-p004-223400be3c:1`

Towards Easy Comparison of Local Businesses Using Online Reviews, p. 4, Fig. 2, panel a

**Drawing source**  [ECompSummaryReference.vue](../_shared/ecomp-bars/ECompSummaryReference.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.6215807419297701,
    0.46970322372249573,
    0.7461965037561604,
    0.510428029733229,
    0.8151762669610598
  ],
  "meanTone": 4,
  "priceLevel": 2
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ecomp-star --example public.png
node evaluation/evaluate.mjs ecomp-star --reference target.png --index 0
~~~
