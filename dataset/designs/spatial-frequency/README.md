# spatial-frequency

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/spatial-frequency/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `spatial-frequency` · **Catalog anchor** `32b273b95656-p004-dcd37afe33:1`

Set Size Matters: Capacity-Limited Perception of Grouped Spatial-Frequency Glyphs, p. 4, Fig. 2

**Drawing source**  [SpatialFrequencyGlyph.vue](SpatialFrequencyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "level": 0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs spatial-frequency --example public.png
node evaluation/evaluate.mjs spatial-frequency --reference target.png --index 0
~~~
