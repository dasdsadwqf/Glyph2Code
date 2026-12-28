# coivis-feature

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `coivis-feature` · **Catalog anchor** `9333e7490f9e-p009-0f1ab9664f:1`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 9, Fig. 3

**Drawing source**  [CoiVisGlyph.vue](../_shared/coi-vis/CoiVisGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "features": [
    {
      "kind": "attention",
      "width": 11.5,
      "color": "#ff5000",
      "value": 0.6261,
      "center": [
        6.3,
        4.0
      ]
    }
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs coivis-feature --example public.png
node evaluation/evaluate.mjs coivis-feature --reference target.png --index 0
~~~
