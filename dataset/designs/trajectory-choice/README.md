# trajectory-choice

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `trajectory-choice` · **Catalog anchor** `8d8a04eddadd-p004-aff1d9d9fd:1`

Evaluation of illustration-inspired techniques for time-varying data visualization, p. 4, Fig. 6

**Drawing source**  [TrajectoryChoiceGlyph.vue](../../glyphs/trajectory-choice/TrajectoryChoiceGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py trajectory-choice --example public.png
python evaluation/evaluate.py trajectory-choice --reference target.png --index 0
~~~
