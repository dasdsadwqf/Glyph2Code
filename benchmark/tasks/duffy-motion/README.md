# duffy-motion

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `duffy-motion` · **Anchor** `e5e059a1260f-p007-9f4ccf0ad0:1`

Glyph-Based Video Visualization for Semen Analysis, p. 7, Fig. 5

**Drawing source**  [DuffyMotionGlyph.vue](../../../dataset/glyphs/duffy-motion/DuffyMotionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "scale": 0.973661104428096,
  "velocity": [
    87.01302790124258,
    57.50651073926043,
    29.00252493426733
  ],
  "zeroRadius": 36.33483595394627,
  "vslColor": "#ba51a0",
  "beat": 2.924346398490613,
  "lateral": 21.87937990665817,
  "deviation": 73.73531895452861,
  "direction": true,
  "head": {
    "width": 23.95585669183661,
    "height": 37.53182110692792,
    "rotation": 33.916091755943455,
    "fill": "#d5d8f6"
  },
  "tail": {
    "length": 72.80339199305853,
    "angle": -71.1387895075369,
    "width": 6.751661000284427,
    "markers": 2,
    "color": "#55afa6",
    "fan": 48.39023495717657,
    "fanLength": 25.091837791482476
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py duffy-motion --example public.png
python evaluation/evaluate.py duffy-motion --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/duffy-motion.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
