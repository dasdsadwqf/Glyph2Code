# asymmetric-dyad

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/asymmetric-dyad/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `asymmetric-dyad` · **Catalog anchor** `351772bf023b-p003-e2cc2c026d:1`

Asymmetric Relations in Longitudinal Social Networks, p. 3, Fig. 5

**Drawing source**  [AsymmetricDyadGlyph.vue](AsymmetricDyadGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"ratings":[[1,1],[1,2],[1,2],[1,2],[1,2],[3,4],[3,5],[4,6],[5,5],[5,6],[6,6],[6,5],[7,6],[7,6],[7,7]]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs asymmetric-dyad --example public.png
node evaluation/evaluate.mjs asymmetric-dyad --reference target.png --index 0
~~~
