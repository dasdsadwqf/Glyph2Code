# qball-odf

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/qball-odf/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `qball-odf` · **Catalog anchor** `0d76f296386a-p008-69b7924b83:1`

Sparse q-ball imaging towards efficient visual exploration of HARDI data, p. 8, Fig. 10, panel 字典图板

**Drawing source**  [QBallOdfGlyph.vue](QBallOdfGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coefficients": [
    -0.625241,
    -0.2308295,
    0.3497219,
    -0.2860717,
    0.07822,
    -0.3995255,
    0.2530326,
    -0.126655,
    -0.0977839,
    -0.1899723,
    0.0508942,
    0.1194481,
    0.0050339,
    0.1374038,
    -0.1425741,
    -0.1792785,
    0.351791,
    -0.3953597,
    0.5815774,
    -0.0778744,
    -0.0539826,
    0.0301028,
    -0.0815508,
    -0.1924416,
    0.1873384,
    -0.07643,
    0.2557312,
    0.2603299,
    -0.393584,
    0.4282938,
    0.4404631,
    -0.5189549,
    0.0166401,
    0.070564,
    0.0429577,
    -0.1004157,
    0.0516586,
    0.1000352,
    -0.042236,
    -0.0272673,
    -0.0266523,
    0.3853967,
    -0.0703767,
    -0.0129995,
    0.21089
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs qball-odf --example public.png
node evaluation/evaluate.mjs qball-odf --reference target.png --index 0
~~~
