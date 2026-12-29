# sky-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/sky-star/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `sky-star` · **Catalog anchor** `8b6019ba00e0-p005-3d00af77db:3`

SkyLens: Visual Analysis of Skyline on Multi-Dimensional Data, p. 5, Fig. 4, panel c

**Drawing source**  [SkyLensFigureFour.vue](../_shared/sky-color/SkyLensFigureFour.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "attributes": [
    0.49082439355272567,
    0.9839228778071422,
    0.3641861657683836,
    0.7394118773539349,
    0.8683774825149501,
    0.5012285032624115,
    1.0,
    0.3797988426908997,
    0.6246050126390778,
    0.371696568467159
  ],
  "dominatingScore": 0.5
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs sky-star --example public.png
node evaluation/evaluate.mjs sky-star --reference target.png --index 0
~~~
