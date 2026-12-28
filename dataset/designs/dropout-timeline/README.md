# dropout-timeline

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dropout-timeline/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dropout-timeline` · **Catalog anchor** `71d3e58d2fd6-p008-50622199fd:1`

DropoutSeer: Visualizing learning patterns in Massive Open Online Courses for dropout reasoning and prediction, p. 8, Fig. 7, panel c

**Drawing source**  [DropoutGlyph.vue](DropoutGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "clickShares": [
    0.352778,
    0.369444,
    0.047222,
    0.230556
  ],
  "outerRadius": 23.39,
  "innerRadius": 5.0,
  "assignment": {
    "mean": 0.6465,
    "arcEnd": 0.8889,
    "lowerTick": 0.4236
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dropout-timeline --example public.png
node evaluation/evaluate.mjs dropout-timeline --reference target.png --index 0
~~~
