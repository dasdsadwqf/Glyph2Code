# compass-causal-cell

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `compass-causal-cell` · **Catalog anchor** `de8e48b2f2eb-p007-43dbe093e7:1`

Compass: Towards Better Causal Analysis of Urban Time Series, p. 7, Fig. 7, panel a2

**Drawing source**  [ScopedCausalCompass.vue](../_shared/compass-causal-arrow/ScopedCausalCompass.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "outbound": true,
  "inbound": false
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs compass-causal-cell --example public.png
node evaluation/evaluate.mjs compass-causal-cell --reference target.png --index 0
~~~
