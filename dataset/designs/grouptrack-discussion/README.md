# grouptrack-discussion

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/grouptrack-discussion/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `grouptrack-discussion` · **Catalog anchor** `1dd1e62930a6-p009-c11c702635:1`

GroupTrackVis: A Visual Analytics Approach for Online Group Discussion-Based Teaching, p. 9, Fig. 5, panel left

**Drawing source**  [GroupTrackDiscussionGlyph.vue](GroupTrackDiscussionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs grouptrack-discussion --example public.png
node evaluation/evaluate.mjs grouptrack-discussion --reference target.png --index 0
~~~
