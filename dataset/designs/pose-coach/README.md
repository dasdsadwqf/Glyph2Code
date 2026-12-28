# pose-coach

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/pose-coach/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `pose-coach` · **Catalog anchor** `36bf8ac78ffb-p003-bd7ef95996:5`

PoseCoach: A Customizable Analysis and Visualization System for Video-Based Running Coaching, p. 3, Fig. 2, panel b

**Drawing source**  [PoseCoachGlyph.vue](PoseCoachGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "offset": [
    -0.11944,
    0.1683
  ],
  "strike": "mid"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs pose-coach --example public.png
node evaluation/evaluate.mjs pose-coach --reference target.png --index 0
~~~
