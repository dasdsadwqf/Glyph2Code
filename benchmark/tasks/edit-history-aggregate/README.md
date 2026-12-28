# edit-history-aggregate

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `edit-history-aggregate` · **Anchor** `59e3422e90d2-p004-43eb59deb1:4`

Edit-History Vis: An Interactive Visual Exploration and Analysis on Wikipedia Edit History, p. 4, Fig. 4, panel Aggregation glyph

**Drawing source**  [EditHistoryAggregateGlyph.vue](../../../dataset/glyphs/edit-history-aggregate/EditHistoryAggregateGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py edit-history-aggregate --example public.png
python evaluation/evaluate.py edit-history-aggregate --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/edit-history-aggregate.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
