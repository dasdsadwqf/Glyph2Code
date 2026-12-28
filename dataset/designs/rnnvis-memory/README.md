# rnnvis-memory

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rnnvis-memory/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rnnvis-memory` · **Catalog anchor** `a46cdc7b1548-p009-447532f7e0:7`

Understanding Hidden Memories of Recurrent Neural Networks, p. 9, Fig. 10

**Drawing source**  [RnnVisGlyph.vue](../_shared/rnn-vis/RnnVisGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "units": [
    -0.660004,
    -0.630005,
    -0.630005,
    -0.580002,
    -0.550003,
    -0.089996,
    -0.550003,
    -0.509995,
    -0.259995,
    -0.529999,
    -0.498032,
    -0.520004,
    -0.509995,
    -0.619995,
    -0.5,
    -0.360001,
    0.210007
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rnnvis-memory --example public.png
node evaluation/evaluate.mjs rnnvis-memory --reference target.png --index 0
~~~
