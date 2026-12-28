# trajectory-choice

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/trajectory-choice/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `trajectory-choice` · **Catalog anchor** `8d8a04eddadd-p004-aff1d9d9fd:1`

Evaluation of illustration-inspired techniques for time-varying data visualization, p. 4, Fig. 6

**Drawing source**  [TrajectoryChoiceGlyph.vue](TrajectoryChoiceGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "samples": [
    {
      "t": 0,
      "x": 75,
      "y": 100
    },
    {
      "t": 1,
      "x": 75,
      "y": 24
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs trajectory-choice --example public.png
node evaluation/evaluate.mjs trajectory-choice --reference target.png --index 0
~~~
