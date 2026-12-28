# doi-metanode

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `doi-metanode` · **Catalog anchor** `6ecfab5223bd-p009-65f6bdaf81:1`

A Modular Degree-of-Interest Specification for the Visual Analysis of Large Dynamic Networks, p. 9, Fig. 2

**Drawing source**  [DoiMetanodeGlyph.vue](DoiMetanodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": {
    "mode": "schematic",
    "upperAngle": 26.760954544856745,
    "lowerRatio": 0.2
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs doi-metanode --example public.png
node evaluation/evaluate.mjs doi-metanode --reference target.png --index 0
~~~
