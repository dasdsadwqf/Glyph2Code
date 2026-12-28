# incremental-classifier

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/incremental-classifier/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `incremental-classifier` · **Catalog anchor** `0026603896fe-p004-25dfefaab6:1`

An Interactive Visual Analytics System for Incremental Classification Based on Semi-supervised Topic Modeling, p. 4, Fig. 2, panel a

**Drawing source**  [IncrementalClassifierGlyph.vue](IncrementalClassifierGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs incremental-classifier --example public.png
node evaluation/evaluate.mjs incremental-classifier --reference target.png --index 0
~~~
