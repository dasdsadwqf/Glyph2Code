# compass-causal-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `compass-causal-arrow` · **Catalog anchor** `de8e48b2f2eb-p006-2244952645:1`

Compass: Towards Better Causal Analysis of Urban Time Series, p. 6, Fig. 5

**Drawing source**  [ScopedCausalCompass.vue](../_shared/compass-causal-arrow/ScopedCausalCompass.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": -71.73118225969571,
  "outboundOpacity": 1.0,
  "inboundOpacity": null
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs compass-causal-arrow --example public.png
node evaluation/evaluate.mjs compass-causal-arrow --reference target.png --index 0
~~~
