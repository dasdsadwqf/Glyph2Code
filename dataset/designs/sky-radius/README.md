# sky-radius

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/sky-radius/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `sky-radius` · **Catalog anchor** `8b6019ba00e0-p005-3d00af77db:1`

SkyLens: Visual Analysis of Skyline on Multi-Dimensional Data, p. 5, Fig. 4, panel a

**Drawing source**  [SkyLensFigureFour.vue](../_shared/sky-color/SkyLensFigureFour.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "attributes": [
    0.8354023423866471,
    0.5138303694242463,
    1.0,
    0.34894594680149205,
    0.5623459057405421,
    0.3187427570748798,
    0.48847247717102266,
    0.9084374709611057,
    0.3197987933397783,
    0.753618704728214
  ],
  "dominatingScore": 0.5
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs sky-radius --example public.png
node evaluation/evaluate.mjs sky-radius --reference target.png --index 0
~~~
