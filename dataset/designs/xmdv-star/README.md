# xmdv-star

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `xmdv-star` · **Catalog anchor** `dbf171f7f585-p007-7d56951ee2:1`

XmdvTool: integrating multiple methods for visualizing multivariate data, p. 7, Fig. 2

**Drawing source**  [OrderedStarGlyph.vue](../_shared/ordered-star/OrderedStarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    260.35,
    11.0,
    455.5,
    178.15,
    133.9,
    93.4,
    8.6
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs xmdv-star --example public.png
node evaluation/evaluate.mjs xmdv-star --reference target.png --index 0
~~~
