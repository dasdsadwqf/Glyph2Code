# orderability-shape

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `orderability-shape` · **Catalog anchor** `6370e205fcda-p003-c02e165fc5:76`

How Ordered Is It? On the Perceptual Orderability of Visual Channels, p. 3, Fig. 2, panel f，第 1 列

**Drawing source**  [OrderabilityGlyph.vue](../_shared/orderability/OrderabilityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": 37.2
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs orderability-shape --example public.png
node evaluation/evaluate.mjs orderability-shape --reference target.png --index 0
~~~
