# grouptrack-discussion

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `grouptrack-discussion` · **Anchor** `1dd1e62930a6-p009-c11c702635:1`

GroupTrackVis: A Visual Analytics Approach for Online Group Discussion-Based Teaching, p. 9, Fig. 5, panel left

**Drawing source**  [GroupTrackDiscussionGlyph.vue](../../../dataset/glyphs/group-track-discussion/GroupTrackDiscussionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py grouptrack-discussion --example public.png
python evaluation/evaluate.py grouptrack-discussion --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/grouptrack-discussion.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
