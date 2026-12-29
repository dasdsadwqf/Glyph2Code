# topic-uncertainty

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/topic-uncertainty/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `topic-uncertainty` · **Catalog anchor** `98004c067764-p006-42969d1dd0:1`

TopicPanorama: A Full Picture of Relevant Topics, p. 6, Fig. 9, panel uncertainty diagram

**Drawing source**  [TopicUncertaintyGlyph.vue](TopicUncertaintyGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "id": "Test topic",
    "corpora": [
      "B",
      "A",
      "C"
    ],
    "uncertaintyCost": 0.8293869208724731
  },
  "context": {
    "parameters": {
      "corpora": [
        {
          "id": "A",
          "color": "#99ca3b"
        },
        {
          "id": "B",
          "color": "#f8a362"
        },
        {
          "id": "C",
          "color": "#6da5d4"
        }
      ],
      "costDomain": [
        0,
        1
      ],
      "angleRange": [
        0,
        155
      ],
      "startAngle": -70.33971238684133,
      "uncertaintyCenter": 259.4942885053894,
      "showUncertainty": false
    }
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs topic-uncertainty --example public.png
node evaluation/evaluate.mjs topic-uncertainty --reference target.png --index 0
~~~
