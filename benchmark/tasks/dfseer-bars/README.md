# dfseer-bars

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dfseer-bars` · **Anchor** `706b0c694b58-p005-0d14adcf89:2`

DFSeer: A Visual Analytics Approach to Facilitate Model Selection for Demand Forecasting, p. 5, Fig. 3, panel b

**Drawing source**  [DFSeerGlyph.vue](../../../dataset/glyphs/df-seer/DFSeerGlyph.vue) · [fixed-density-reference.js](../../../dataset/glyphs/dfseer-bars/fixed-density-reference.js)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"models":[{"id":"model-1","type":"knn","accuracy":0.993,"variance":0.06273511582814573},{"id":"model-2","type":"cat","accuracy":0.963,"variance":0.061748872333911624},{"id":"model-3","type":"arimax","accuracy":0.673,"variance":0.058522685988366165},{"id":"model-4","type":"unidentified","accuracy":0.673,"variance":0.05675914889274416},{"id":"model-5","type":"myarimax","accuracy":0.667,"variance":0.05465293397285437}],"density":{"amplitudes":[0,0,0,0.025,0.275,0.475,0.675,0.775,0.775,0.675,0.525,0.375,0.325,0.325,0.325,0.175,0.0,0,0,0,0,0,0,0,0]}}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dfseer-bars --example public.png
python evaluation/evaluate.py dfseer-bars --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dfseer-bars.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
