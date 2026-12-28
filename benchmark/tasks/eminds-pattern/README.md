# eminds-pattern

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `eminds-pattern` · **Anchor** `7e3f10a6e160-p012-70e65d3d6f:2`

EMINDS: Understanding User Behavior Progression for Mental Health Exploration on Social Media, p. 12, Fig. 8, panel 8(D)

**Drawing source**  [EmindsPatternGlyph.vue](../../../dataset/glyphs/eminds-pattern/EmindsPatternGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py eminds-pattern --example public.png
python evaluation/evaluate.py eminds-pattern --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/eminds-pattern.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
