# sky-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/sky-star/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `sky-star` · **Catalog anchor** `8b6019ba00e0-p005-3d00af77db:3`

SkyLens: Visual Analysis of Skyline on Multi-Dimensional Data, p. 5, Fig. 4, panel c

**Drawing source**  [SkyLensFigureFour.vue](../_shared/sky-color/SkyLensFigureFour.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs sky-star --example public.png
node evaluation/evaluate.mjs sky-star --reference target.png --index 0
~~~
