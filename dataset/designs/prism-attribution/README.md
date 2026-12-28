# prism-attribution

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/prism-attribution/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `prism-attribution` · **Catalog anchor** `9e405da74c0f-p005-05fcc3c788:1`

PrismBreak: Exploration of Multi-Dimensional Mixture Models, p. 5, Fig. 4

**Drawing source**  [PrismAttributionGlyph.vue](PrismAttributionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs prism-attribution --example public.png
node evaluation/evaluate.mjs prism-attribution --reference target.png --index 0
~~~
