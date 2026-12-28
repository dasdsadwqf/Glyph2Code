# chromatin-sphere

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `chromatin-sphere` · **Catalog anchor** `d00731a05cb3-p006-803f5c9680:1`

Tasks and Visual Abstractions for 3D Chromatin Representation, p. 6, Fig. 2, panel b

**Drawing source**  [ChromatinGlyph.vue](../_shared/chromatin/ChromatinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "points": [
    [
      -1.3284130434782608,
      0,
      0
    ],
    [
      1.3284130434782608,
      0,
      0
    ]
  ],
  "multiplier": 1.0,
  "color": "#9dc24e"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs chromatin-sphere --example public.png
node evaluation/evaluate.mjs chromatin-sphere --reference target.png --index 0
~~~
