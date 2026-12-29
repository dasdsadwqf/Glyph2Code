# grouptrack-discussion

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/grouptrack-discussion/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `grouptrack-discussion` · **Catalog anchor** `1dd1e62930a6-p009-c11c702635:1`

GroupTrackVis: A Visual Analytics Approach for Online Group Discussion-Based Teaching, p. 9, Fig. 5, panel left

**Drawing source**  [GroupTrackDiscussionGlyph.vue](GroupTrackDiscussionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "topicWeights": [
    71.25,
    72.375,
    71.875,
    72.125,
    72.375
  ],
  "memberLengthsPx": [
    61,
    51.5,
    42,
    42.8
  ],
  "interactionsSweep": 60.0832,
  "durationSweep": 314.7928
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs grouptrack-discussion --example public.png
node evaluation/evaluate.mjs grouptrack-discussion --reference target.png --index 0
~~~
