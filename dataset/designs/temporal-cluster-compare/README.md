# temporal-cluster-compare

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `temporal-cluster-compare` · **Catalog anchor** `4e63c07579b3-p004-8456674a9e:1`

Supporting the Visual Analysis of Dynamic Networks by Clustering associated Temporal Attributes, p. 4, Fig. 4

**Drawing source**  [TemporalClusterGlyph.vue](../_shared/temporal-cluster/TemporalClusterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"active":0.77436,"comparison":1.0,"values":[0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.01818,0.03636,0.10909,0.10909,0.10909,0.10909,0.10909,0.10909,0.38182,0.38182,0.38182,0.38182,0.94545,0.94545,0.94545,0.94545,0.94545,0.96364,0.96364,0.96364,0.96364,0.96364,0.96364,0.96364,0.96364,0.96364]}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs temporal-cluster-compare --example public.png
node evaluation/evaluate.mjs temporal-cluster-compare --reference target.png --index 0
~~~
