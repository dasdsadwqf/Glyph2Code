# stress-streamline

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/stress-streamline/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `stress-streamline` · **Catalog anchor** `902db045b9d2-p006-c62a791c0d:1`

Glyph-Based Comparative Stress Tensor Visualization in Cerebral Aneurysms, p. 6, Fig. 6

**Drawing source**  [StressStreamlineGlyph.vue](StressStreamlineGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"sections":[[8.0,51.82,41.68,51.5,12.48],[23.44,50.6,42.1,51.5,12.39],[38.89,50.5,43.0,50.83,12.67],[54.33,50.0,43.5,50.0,12.76],[69.78,49.59,43.91,50.0,12.76],[85.22,50.0,44.5,49.58,13.07],[100.67,49.5,45.0,50.0,13.5],[116.11,50.0,44.5,49.5,13.13],[131.56,49.5,45.0,49.04,13.54],[147.0,49.0,44.5,49.02,13.52],[162.44,49.5,44.0,49.0,12.76],[177.89,50.0,43.5,49.58,13.08],[193.33,49.5,43.0,49.58,13.07],[208.78,50.01,42.51,50.0,12.76],[224.22,50.5,42.06,51.0,12.76],[239.67,51.5,41.45,51.84,12.66],[255.11,52.5,41.0,52.5,12.48],[270.56,53.19,40.31,54.14,12.64],[286.0,55.0,39.5,54.81,12.31]]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs stress-streamline --example public.png
node evaluation/evaluate.mjs stress-streamline --reference target.png --index 0
~~~
