# ring-motif-biclique

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ring-motif-biclique` · **Catalog anchor** `b3ce2855ac58-p007-8c4adb74f9:2`

Noisy Graph Patterns via Ordered Matrices, p. 7, Fig. 3, panel a

**Drawing source**  [RingMotifGlyph.vue](../_shared/ring-motif/RingMotifGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coveredAreaUnits": 696.763513488639,
  "presentAreaUnits": 653.2719049529325,
  "shared": {
    "side": "opposite",
    "start": 0.4998592832052582,
    "end": 0.9997512745680099
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ring-motif-biclique --example public.png
node evaluation/evaluate.mjs ring-motif-biclique --reference target.png --index 0
~~~
