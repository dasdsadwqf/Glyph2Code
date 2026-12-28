# tcp-cluster

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tcp-cluster` · **Catalog anchor** `68983196075b-p006-5c550f2065:1`

Visual Analysis of Tumor Control Models for Prediction of Radiotherapy Response, p. 6, Fig. Figure 7

**Drawing source**  [TcpClusterGlyph.vue](TcpClusterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "cohesionDisplay": 1.0,
  "leftLinkSeparation": 0.6153846153846152,
  "lowerLinkSeparation": 0.6153846153846152
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tcp-cluster --example public.png
node evaluation/evaluate.mjs tcp-cluster --reference target.png --index 0
~~~
