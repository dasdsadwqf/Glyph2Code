# ensemble-component

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ensemble-component/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ensemble-component` · **Catalog anchor** `e53f4a04ab2d-p006-008c3483b7:1`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 6, Fig. 5

**Drawing source**  [EnsembleCorrelationGlyph.vue](../_shared/ensemble-correlation/EnsembleCorrelationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "label": "C1",
  "weightTone": 0.05882
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ensemble-component --example public.png
node evaluation/evaluate.mjs ensemble-component --reference target.png --index 0
~~~
