# edit-history-aggregate

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/edit-history-aggregate/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `edit-history-aggregate` · **Catalog anchor** `59e3422e90d2-p004-43eb59deb1:4`

Edit-History Vis: An Interactive Visual Exploration and Analysis on Wikipedia Edit History, p. 4, Fig. 4, panel Aggregation glyph

**Drawing source**  [EditHistoryAggregateGlyph.vue](EditHistoryAggregateGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "caller-edit-aggregate-4",
    "editors": [
      {
        "id": "example-editor-insert",
        "revisionCount": 8,
        "representative": {
          "type": "insert",
          "byteDelta": 347
        }
      },
      {
        "id": "example-editor-delete",
        "revisionCount": 6,
        "representative": {
          "type": "delete",
          "byteDelta": -229
        }
      },
      {
        "id": "example-editor-move",
        "revisionCount": 9,
        "representative": {
          "type": "move",
          "byteDelta": 0
        }
      }
    ]
  },
  "context": {
    "parameters": {
      "byteArea": 2,
      "revisionArea": 25,
      "minMarkRadius": 2,
      "gap": 2,
      "padding": 5
    }
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs edit-history-aggregate --example public.png
node evaluation/evaluate.mjs edit-history-aggregate --reference target.png --index 0
~~~
