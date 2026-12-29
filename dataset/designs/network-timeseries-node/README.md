# network-timeseries-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/network-timeseries-node/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `network-timeseries-node` · **Reference source** `3493c616671c-p004-f07-n1` · **Catalog anchor** `a6118dc12986-p002-9477c1ea8a:1`

Visualization of graphs with associated timeseries data, p. 4, Fig. 7, panel Graph, N1, 1 Hr

**Drawing source**  [PathVisStudyNodeGlyph.vue](PathVisStudyNodeGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "nodeIndex": 1,
  "sampleValue": 6.0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs network-timeseries-node --example public.png
node evaluation/evaluate.mjs network-timeseries-node --reference target.png --index 0
~~~
