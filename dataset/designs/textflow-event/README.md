# textflow-event

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `textflow-event` · **Catalog anchor** `505cd15268f1-p004-a786e768b0:1`

TextFlow: Towards Better Understanding of Evolving Topics in Text, p. 4, Fig. 4

**Drawing source**  [TextFlowEventGlyph.vue](../../glyphs/text-flow-event/TextFlowEventGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py textflow-event --example public.png
python evaluation/evaluate.py textflow-event --reference target.png --index 0
~~~
