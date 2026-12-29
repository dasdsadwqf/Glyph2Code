# eminds-pattern

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/eminds-pattern/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `eminds-pattern` · **Catalog anchor** `7e3f10a6e160-p012-70e65d3d6f:2`

EMINDS: Understanding User Behavior Progression for Mental Health Exploration on Social Media, p. 12, Fig. 8, panel 8(D)

**Drawing source**  [EmindsPatternGlyph.vue](EmindsPatternGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "id": "pattern-sample",
    "rows": [
      {
        "id": "a",
        "count": 12,
        "stages": [
          "B",
          "A"
        ]
      },
      {
        "id": "b",
        "count": 18,
        "stages": [
          "C",
          "B"
        ]
      }
    ]
  },
  "context": {
    "parameters": {
      "patternLength": 2,
      "columnWidth": 24,
      "columnGap": 1,
      "rowGap": 2,
      "heightMode": "frequency",
      "pixelsPerCount": 2.5,
      "proportionHeight": 45,
      "order": "provided",
      "stageColors": {
        "A": "#e5a555",
        "B": "#24889b",
        "C": "#bf6877"
      },
      "highlightedIds": []
    }
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs eminds-pattern --example public.png
node evaluation/evaluate.mjs eminds-pattern --reference target.png --index 0
~~~
