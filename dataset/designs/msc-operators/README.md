# msc-operators

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `msc-operators` · **Catalog anchor** `f9cac1fbd889-p005-71bc335285:2`

Manipulable Semantic Components: a Computational Representation of Data Visualization Scenes, p. 5, Fig. 8

**Drawing source**  [MscOperatorsGlyph.vue](MscOperatorsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "categories-demo",
    "rows": [
      {
        "id": "b",
        "key": "B"
      },
      {
        "id": "e",
        "key": null
      },
      {
        "id": "a",
        "key": "D"
      }
    ]
  },
  "context": {
    "operator": {
      "kind": "input"
    },
    "parameters": {
      "missing": "exclude"
    }
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs msc-operators --example public.png
node evaluation/evaluate.mjs msc-operators --reference target.png --index 0
~~~
