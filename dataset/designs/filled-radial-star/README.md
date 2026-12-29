# filled-radial-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/filled-radial-star/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `filled-radial-star` · **Catalog anchor** `10d22189bcd2-p002-13e2ef3250:5`

An interactive 3D integration of parallel coordinates and star glyphs, p. 2, Fig. 1, panel 5

**Drawing source**  [FilledRadialStarGlyph.vue](FilledRadialStarGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"record":{"id":"new-20-field-record-5","values":[68.91419503398906,86.68978884972995,80.26513806245329,96.49140207152874,57.3111749979258,75.8929565038168,91.3099136697821,73.37056037877191,93.39723176266695,61.17418921613951,80.25456985782905,100,74.15619962196311,64.47193509234694,58.00049681978313,80.03631727323886,66.20897884992073,85.71650037285731,84.75462294591753,80.96544498650618]},"context":{"parameters":{"valueDomains":[[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100],[0,100]],"radius":92}}}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs filled-radial-star --example public.png
node evaluation/evaluate.mjs filled-radial-star --reference target.png --index 0
~~~
