# stress-solid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/stress-solid/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `stress-solid` · **Catalog anchor** `902db045b9d2-p002-5ab30ee39b:1`

Glyph-Based Comparative Stress Tensor Visualization in Cerebral Aneurysms, p. 2, Fig. 1

**Drawing source**  [StressSolidGlyph.vue](StressSolidGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "layers": [
    {
      "wall": "outer",
      "center": [
        97.49,
        107.76
      ],
      "axes": [
        98.31,
        45.41,
        9.0
      ],
      "view": [
        26.688,
        33.48,
        -68.578
      ],
      "color": "#7996bc",
      "endColor": "#394659",
      "opacity": 0.89
    },
    {
      "wall": "inner",
      "center": [
        97.91,
        106.08
      ],
      "axes": [
        62.75,
        28.05,
        5.0
      ],
      "view": [
        21.099,
        40.032,
        -58.768
      ],
      "color": "#dfd551",
      "endColor": "#7f791e",
      "opacity": 0.83
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs stress-solid --example public.png
node evaluation/evaluate.mjs stress-solid --reference target.png --index 0
~~~
