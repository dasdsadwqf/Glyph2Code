# vismop-average

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `vismop-average` · **Catalog anchor** `86da901dba23-p006-45f3213078:1`

visMOP - A Visual Analytics Approach for Multi-omics Pathways, p. 6, Fig. 3

**Drawing source**  [VisMopGlyph.vue](../_shared/vis-mop/VisMopGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "averages": [
    0.202,
    -0.087,
    null
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs vismop-average --example public.png
node evaluation/evaluate.mjs vismop-average --reference target.png --index 0
~~~
