# vasabi-task

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `vasabi-task` · **Catalog anchor** `c3aab5bf8178-p006-cbe7ddce0d:1`

VASABI: Hierarchical User Profiles for Interactive Visual User Behaviour Analytics, p. 6, Fig. 5

**Drawing source**  [VasabiTaskGlyph.vue](VasabiTaskGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs vasabi-task --example public.png
node evaluation/evaluate.mjs vasabi-task --reference target.png --index 0
~~~
