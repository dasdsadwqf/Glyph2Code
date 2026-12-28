# ring-motif-clique

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ring-motif-clique` · **Catalog anchor** `b3ce2855ac58-p007-8c4adb74f9:1`

Noisy Graph Patterns via Ordered Matrices, p. 7, Fig. 3, panel a

**Drawing source**  [RingMotifGlyph.vue](../_shared/ring-motif/RingMotifGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coveredAreaUnits": 1109.3908072826835,
  "presentAreaUnits": 1109.3908072826835,
  "shared": {
    "start": 0.9124756165641432,
    "length": 0.24821210243654993
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ring-motif-clique --example public.png
node evaluation/evaluate.mjs ring-motif-clique --reference target.png --index 0
~~~
