# stress-solid

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `stress-solid` · **Anchor** `902db045b9d2-p002-5ab30ee39b:1`

Glyph-Based Comparative Stress Tensor Visualization in Cerebral Aneurysms, p. 2, Fig. 1

**Drawing source**  [StressSolidGlyph.vue](../../../dataset/glyphs/stress-solid/StressSolidGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py stress-solid --example public.png
python evaluation/evaluate.py stress-solid --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/stress-solid.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
