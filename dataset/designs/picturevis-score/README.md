# picturevis-score

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `picturevis-score` · **Catalog anchor** `893d66c892fd-p006-6796e35dea:1`

Comparing Personal Image Collections with PICTuReVis, p. 6, Fig. 6, panel b

**Drawing source**  [PicturevisScoreGlyph.vue](../../glyphs/picturevis-score/PicturevisScoreGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "id": "observation",
  "cells": [
    {
      "id": "early",
      "bins": [
        {
          "score": 0.2985694749433262,
          "count": 12
        },
        {
          "score": 0.48282817356216456,
          "count": 4
        }
      ],
      "conceptMatch": false,
      "coLocated": true
    }
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py picturevis-score --example public.png
python evaluation/evaluate.py picturevis-score --reference target.png --index 0
~~~
