# picturevis-score

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/picturevis-score/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `picturevis-score` · **Catalog anchor** `893d66c892fd-p006-6796e35dea:1`

Comparing Personal Image Collections with PICTuReVis, p. 6, Fig. 6, panel b

**Drawing source**  [PicturevisScoreGlyph.vue](PicturevisScoreGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs picturevis-score --example public.png
node evaluation/evaluate.mjs picturevis-score --reference target.png --index 0
~~~
