# prism-attribution

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/prism-attribution/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `prism-attribution` · **Catalog anchor** `9e405da74c0f-p005-05fcc3c788:1`

PrismBreak: Exploration of Multi-Dimensional Mixture Models, p. 5, Fig. 4

**Drawing source**  [PrismAttributionGlyph.vue](PrismAttributionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "coefficients": [
    0,
    1,
    0,
    0,
    0,
    0,
    0,
    0,
    0
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs prism-attribution --example public.png
node evaluation/evaluate.mjs prism-attribution --reference target.png --index 0
~~~
