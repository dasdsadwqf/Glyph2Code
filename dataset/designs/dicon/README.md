# dicon

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dicon/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dicon` · **Catalog anchor** `a62736974090-p003-dd892a69d3:1`

DICON: Interactive Visual Analysis of Multidimensional Clusters, p. 3, Fig. 2

**Drawing source**  [DiconFig2PrintPlate.vue](DiconFig2PrintPlate.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "cancer": 0.2866321942446,
  "hiv": 0.15223870903277,
  "kidney-disorder": 0.1076568745004,
  "diabetes": 0.20324690247802,
  "cold": 0.10309152677858,
  "heart-disease": 0.14713379296563
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dicon --example public.png
node evaluation/evaluate.mjs dicon --reference target.png --index 0
~~~
