# network-timeseries-node

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `network-timeseries-node` · **Reference source** `3493c616671c-p004-f07-n1` · **Catalog anchor** `a6118dc12986-p002-9477c1ea8a:1`

Visualization of graphs with associated timeseries data, p. 4, Fig. 7, panel Graph, N1, 1 Hr

**Drawing source**  [PathVisStudyNodeGlyph.vue](../../glyphs/path-vis-study-node/PathVisStudyNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "nodeIndex": 1,
  "sampleValue": 6.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py network-timeseries-node --example public.png
python evaluation/evaluate.py network-timeseries-node --reference target.png --index 0
~~~
