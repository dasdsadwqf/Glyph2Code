# picturevis-score

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/picturevis-score/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `picturevis-score` · **Catalog anchor** `893d66c892fd-p006-6796e35dea:1`

Comparing Personal Image Collections with PICTuReVis, p. 6, Fig. 6, panel b

**Drawing source**  [PicturevisScoreGlyph.vue](PicturevisScoreGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs picturevis-score --example public.png
node evaluation/evaluate.mjs picturevis-score --reference target.png --index 0
~~~
