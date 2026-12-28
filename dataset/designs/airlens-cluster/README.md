# airlens-cluster

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/airlens-cluster/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `airlens-cluster` · **Reference source** `35e05ee6dae7-p004-f02-k5-c3` · **Catalog anchor** `35e05ee6dae7-p005-29b7302695:1`

AirLens: Multi-Level Visual Exploration of Air Quality Evolution in Urban Agglomerations, p. 4, Fig. 2, panel B, K=5, C3

**Drawing source**  [AirLensClusterDisplayGlyph.vue](AirLensClusterDisplayGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"clusterSizeFraction":0.44277469540768527,"clusterPalettePosition":148.875,"pollutants":[{"meanAndPeakRadius":[0.4208955471366553,0.5757588516732274],"peakPalettePosition":260.0,"deviationBand":1,"abnormal":true},{"meanAndPeakRadius":[0.3784810520232755,0.7079731712628066],"peakPalettePosition":320.0,"deviationBand":1,"abnormal":false},{"meanAndPeakRadius":[0.2608639472125934,0.395001025554573],"peakPalettePosition":136.0,"deviationBand":1,"abnormal":false},{"meanAndPeakRadius":[0.28522229208024197,0.4181835748755373],"peakPalettePosition":136.0,"deviationBand":1,"abnormal":true},{"meanAndPeakRadius":[0.2514378845341825,0.5011279748499649],"peakPalettePosition":160.5,"deviationBand":0,"abnormal":false},{"meanAndPeakRadius":[0.21306868259175413,0.4320749035835147],"peakPalettePosition":136.0,"deviationBand":1,"abnormal":false}],"metrics":[0.55,0.8333333333333334,0.9916666666666667]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs airlens-cluster --example public.png
node evaluation/evaluate.mjs airlens-cluster --reference target.png --index 0
~~~
