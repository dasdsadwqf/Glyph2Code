# maico-pitch-strip

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maico-pitch-strip/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `maico-pitch-strip` · **Catalog anchor** `d29387e09875-p005-bd9cb9360b:2`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 5, Fig. 3, panel 流程示例中的时序色带

**Drawing source**  [MaicoMusicGlyph.vue](MaicoMusicGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bands": [
    [
      9,
      0.0,
      0.1389
    ],
    [
      2,
      0.1389,
      0.2778
    ],
    [
      0,
      0.2778,
      0.3981
    ],
    [
      5,
      0.3981,
      0.463
    ],
    [
      2,
      0.463,
      0.5278
    ],
    [
      4,
      0.5278,
      0.6759
    ],
    [
      2,
      0.6759,
      0.8056
    ],
    [
      0,
      0.8056,
      0.9259
    ],
    [
      7,
      0.9259,
      1.0
    ]
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maico-pitch-strip --example public.png
node evaluation/evaluate.mjs maico-pitch-strip --reference target.png --index 0
~~~
