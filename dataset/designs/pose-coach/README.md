# pose-coach

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/pose-coach/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `pose-coach` · **Catalog anchor** `36bf8ac78ffb-p003-bd7ef95996:5`

PoseCoach: A Customizable Analysis and Visualization System for Video-Based Running Coaching, p. 3, Fig. 2, panel b

**Drawing source**  [PoseCoachGlyph.vue](PoseCoachGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "offset": [
    -0.11944,
    0.1683
  ],
  "strike": "mid"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs pose-coach --example public.png
node evaluation/evaluate.mjs pose-coach --reference target.png --index 0
~~~
