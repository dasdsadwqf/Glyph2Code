# incremental-classifier

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `incremental-classifier` · **Anchor** `0026603896fe-p004-25dfefaab6:1`

An Interactive Visual Analytics System for Incremental Classification Based on Semi-supervised Topic Modeling, p. 4, Fig. 2, panel a

**Drawing source**  [IncrementalClassifierGlyph.vue](../../../dataset/glyphs/incremental-classifier/IncrementalClassifierGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "sports-example",
    "documents": [
      {
        "id": "a",
        "annotation": "positive",
        "prediction": "positive"
      },
      {
        "id": "b",
        "annotation": "negative",
        "prediction": "negative"
      },
      {
        "id": "c",
        "annotation": "negative",
        "prediction": "positive"
      },
      {
        "id": "d",
        "annotation": null,
        "prediction": "positive"
      },
      {
        "id": "e",
        "annotation": "positive",
        "prediction": "negative"
      }
    ]
  },
  "context": {
    "parameters": {
      "denominator": "collection"
    }
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py incremental-classifier --example public.png
python evaluation/evaluate.py incremental-classifier --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/incremental-classifier.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
