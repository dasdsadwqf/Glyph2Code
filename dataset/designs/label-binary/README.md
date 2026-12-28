# label-binary

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `label-binary` · **Catalog anchor** `f8996ff3087f-p001-afd49536b2:1`

Instance-Centric Visualization of Probabilistic Multi-Label Data, p. 1, Fig. 1, panel a

**Drawing source**  [RadialLabelsGlyph.vue](../_shared/radial-labels/RadialLabelsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    1.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs label-binary --example public.png
node evaluation/evaluate.mjs label-binary --reference target.png --index 0
~~~
