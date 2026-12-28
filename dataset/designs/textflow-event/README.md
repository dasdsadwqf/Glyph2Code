# textflow-event

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/textflow-event/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `textflow-event` · **Catalog anchor** `505cd15268f1-p004-a786e768b0:1`

TextFlow: Towards Better Understanding of Evolving Topics in Text, p. 4, Fig. 4

**Drawing source**  [TextFlowEventGlyph.vue](TextFlowEventGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "NEW-505cd15268f1-p004-a786e768b0:1",
    "beforeTopics": [],
    "afterTopics": [
      "demo-B"
    ],
    "importance": 0.9757604896180858
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs textflow-event --example public.png
node evaluation/evaluate.mjs textflow-event --reference target.png --index 0
~~~
