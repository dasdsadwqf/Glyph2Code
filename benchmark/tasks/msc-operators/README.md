# msc-operators

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `msc-operators` · **Anchor** `f9cac1fbd889-p005-71bc335285:2`

Manipulable Semantic Components: a Computational Representation of Data Visualization Scenes, p. 5, Fig. 8

**Drawing source**  [MscOperatorsGlyph.vue](../../../dataset/glyphs/msc-operators/MscOperatorsGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py msc-operators --example public.png
python evaluation/evaluate.py msc-operators --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/msc-operators.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
