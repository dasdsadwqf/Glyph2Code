# temporal-cluster

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/temporal-cluster/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `temporal-cluster` · **Catalog anchor** `4e63c07579b3-p003-d1e2d67668:1`

Supporting the Visual Analysis of Dynamic Networks by Clustering associated Temporal Attributes, p. 3, Fig. 1, panel b

**Drawing source**  [TemporalClusterGlyph.vue](../_shared/temporal-cluster/TemporalClusterGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "active": 0.98974,
  "values": [
    0.77143,
    0.77143,
    0.94286,
    0.97143,
    0.97143,
    0.97143,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571
  ],
  "count": 4,
  "highlight": null
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs temporal-cluster --example public.png
node evaluation/evaluate.mjs temporal-cluster --reference target.png --index 0
~~~
