# sky-color

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `sky-color` · **Catalog anchor** `8b6019ba00e0-p005-3d00af77db:2`

SkyLens: Visual Analysis of Skyline on Multi-Dimensional Data, p. 5, Fig. 4, panel b

**Drawing source**  [SkyLensFigureFour.vue](../_shared/sky-color/SkyLensFigureFour.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "attributes": [
    4,
    2,
    5,
    0,
    2,
    0,
    1,
    5,
    0,
    3
  ],
  "dominatingScore": 0.5
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs sky-color --example public.png
node evaluation/evaluate.mjs sky-color --reference target.png --index 0
~~~
