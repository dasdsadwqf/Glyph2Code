# chromatin-cone

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `chromatin-cone` · **Catalog anchor** `d00731a05cb3-p006-803f5c9680:11`

Tasks and Visual Abstractions for 3D Chromatin Representation, p. 6, Fig. 2, panel c

**Drawing source**  [ChromatinGlyph.vue](../_shared/chromatin/ChromatinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "points": [
    [
      -3,
      0,
      0
    ],
    [
      3,
      0,
      0
    ],
    [
      -3,
      0,
      0
    ],
    [
      3,
      0,
      0
    ],
    [
      0,
      -2.55,
      0
    ],
    [
      0,
      2.55,
      0
    ]
  ],
  "multiplier": 0.82,
  "color": "#9ec34f",
  "camera": [
    -8.6,
    0,
    54.35
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs chromatin-cone --example public.png
node evaluation/evaluate.mjs chromatin-cone --reference target.png --index 0
~~~
