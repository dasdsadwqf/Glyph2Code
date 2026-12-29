# cowradar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cowradar/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cowradar` · **Catalog anchor** `f6b49d189b0b-p021-25a13dab44:1`

Vessel Maps: A Survey of Map-Like Visualizations of the Cardiovascular System, p. 21, Fig. 16, panel b

**Drawing source**  [CowradarGlyph.vue](CowradarGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "segmentLength": 0.037839602077518984,
  "intensityMin": 0.301576868189313,
  "intensityMax": 0.4042985972374095
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cowradar --example public.png
node evaluation/evaluate.mjs cowradar --reference target.png --index 0
~~~
