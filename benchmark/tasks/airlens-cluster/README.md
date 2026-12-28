# airlens-cluster

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `airlens-cluster` · **Anchor** `35e05ee6dae7-p005-29b7302695:1`

AirLens: Multi-Level Visual Exploration of Air Quality Evolution in Urban Agglomerations, p. 4, Fig. 2, panel B, K=5, C3

**Drawing source**  [AirLensClusterDisplayGlyph.vue](../../../dataset/glyphs/air-lens-cluster-display/AirLensClusterDisplayGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"clusterSizeFraction":0.44277469540768527,"clusterPalettePosition":148.875,"pollutants":[{"meanAndPeakRadius":[0.4208955471366553,0.5757588516732274],"peakPalettePosition":260.0,"deviationBand":1,"abnormal":true},{"meanAndPeakRadius":[0.3784810520232755,0.7079731712628066],"peakPalettePosition":320.0,"deviationBand":1,"abnormal":false},{"meanAndPeakRadius":[0.2608639472125934,0.395001025554573],"peakPalettePosition":136.0,"deviationBand":1,"abnormal":false},{"meanAndPeakRadius":[0.28522229208024197,0.4181835748755373],"peakPalettePosition":136.0,"deviationBand":1,"abnormal":true},{"meanAndPeakRadius":[0.2514378845341825,0.5011279748499649],"peakPalettePosition":160.5,"deviationBand":0,"abnormal":false},{"meanAndPeakRadius":[0.21306868259175413,0.4320749035835147],"peakPalettePosition":136.0,"deviationBand":1,"abnormal":false}],"metrics":[0.55,0.8333333333333334,0.9916666666666667]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py airlens-cluster --example public.png
python evaluation/evaluate.py airlens-cluster --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/airlens-cluster.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
