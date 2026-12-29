# spatial-frequency

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/spatial-frequency/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `spatial-frequency` · **Catalog anchor** `32b273b95656-p004-dcd37afe33:1`

Set Size Matters: Capacity-Limited Perception of Grouped Spatial-Frequency Glyphs, p. 4, Fig. 2

**Drawing source**  [SpatialFrequencyGlyph.vue](SpatialFrequencyGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "level": 0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs spatial-frequency --example public.png
node evaluation/evaluate.mjs spatial-frequency --reference target.png --index 0
~~~
