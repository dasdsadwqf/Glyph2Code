# chromatin-cone

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/chromatin-cone/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `chromatin-cone` · **Catalog anchor** `d00731a05cb3-p006-803f5c9680:11`

Tasks and Visual Abstractions for 3D Chromatin Representation, p. 6, Fig. 2, panel c

**Drawing source**  [ChromatinGlyph.vue](../_shared/chromatin/ChromatinGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs chromatin-cone --example public.png
node evaluation/evaluate.mjs chromatin-cone --reference target.png --index 0
~~~
