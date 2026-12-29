# edit-handle

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/edit-handle/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `edit-handle` · **Catalog anchor** `b732dd9dbce3-p005-7d8eac9ce4:1`

Sketching Uncertainty into Simulations, p. 5, Fig. 6, panel a

**Drawing source**  [EditHandleGlyph.vue](EditHandleGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "shift": [
    0,
    0
  ],
  "rateScale": 1
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs edit-handle --example public.png
node evaluation/evaluate.mjs edit-handle --reference target.png --index 0
~~~
