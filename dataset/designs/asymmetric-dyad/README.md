# asymmetric-dyad

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/asymmetric-dyad/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `asymmetric-dyad` · **Catalog anchor** `351772bf023b-p003-e2cc2c026d:1`

Asymmetric Relations in Longitudinal Social Networks, p. 3, Fig. 5

**Drawing source**  [AsymmetricDyadGlyph.vue](AsymmetricDyadGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"ratings":[[1,1],[1,2],[1,2],[1,2],[1,2],[3,4],[3,5],[4,6],[5,5],[5,6],[6,6],[6,5],[7,6],[7,6],[7,7]]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs asymmetric-dyad --example public.png
node evaluation/evaluate.mjs asymmetric-dyad --reference target.png --index 0
~~~
