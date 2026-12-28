# dicon

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dicon` · **Catalog anchor** `a62736974090-p003-dd892a69d3:1`

DICON: Interactive Visual Analysis of Multidimensional Clusters, p. 3, Fig. 2

**Drawing source**  [DiconFig2PrintPlate.vue](../../glyphs/dicon-fig2-print-plate/DiconFig2PrintPlate.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dicon --example public.png
python evaluation/evaluate.py dicon --reference target.png --index 0
~~~
