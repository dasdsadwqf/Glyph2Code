# chromatin-sphere

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/chromatin-sphere/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `chromatin-sphere` · **Catalog anchor** `d00731a05cb3-p006-803f5c9680:1`

Tasks and Visual Abstractions for 3D Chromatin Representation, p. 6, Fig. 2, panel b

**Drawing source**  [ChromatinGlyph.vue](../_shared/chromatin/ChromatinGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs chromatin-sphere --example public.png
node evaluation/evaluate.mjs chromatin-sphere --reference target.png --index 0
~~~
