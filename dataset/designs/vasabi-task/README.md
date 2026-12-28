# vasabi-task

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/vasabi-task/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `vasabi-task` · **Catalog anchor** `c3aab5bf8178-p006-cbe7ddce0d:1`

VASABI: Hierarchical User Profiles for Interactive Visual User Behaviour Analytics, p. 6, Fig. 5

**Drawing source**  [VasabiTaskGlyph.vue](VasabiTaskGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "taskId": "0",
  "groups": [
    "g0",
    "g0",
    "g1",
    "g2",
    "g2"
  ],
  "frequencies": [
    0.035,
    0.08
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs vasabi-task --example public.png
node evaluation/evaluate.mjs vasabi-task --reference target.png --index 0
~~~
