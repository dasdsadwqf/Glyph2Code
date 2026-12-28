# orderability-orientation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/orderability-orientation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `orderability-orientation` · **Catalog anchor** `6370e205fcda-p003-c02e165fc5:61`

How Ordered Is It? On the Perceptual Orderability of Visual Channels, p. 3, Fig. 2, panel e，第 1 列

**Drawing source**  [OrderabilityGlyph.vue](../_shared/orderability/OrderabilityGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": 37.2
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs orderability-orientation --example public.png
node evaluation/evaluate.mjs orderability-orientation --reference target.png --index 0
~~~
