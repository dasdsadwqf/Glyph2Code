# msc-operators

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/msc-operators/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `msc-operators` · **Catalog anchor** `f9cac1fbd889-p005-71bc335285:2`

Manipulable Semantic Components: a Computational Representation of Data Visualization Scenes, p. 5, Fig. 8

**Drawing source**  [MscOperatorsGlyph.vue](MscOperatorsGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs msc-operators --example public.png
node evaluation/evaluate.mjs msc-operators --reference target.png --index 0
~~~
