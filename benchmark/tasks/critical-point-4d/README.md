# critical-point-4d

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `critical-point-4d` · **Anchor** `831a47c500f0-p005-de149afc45:16`

Visualization of 4D Vector Field Topology, p. 5, Fig. Table 4, panel p (restored complete owned glyph)

**Drawing source**  [CriticalPoint4dGlyph.vue](../../../dataset/glyphs/critical-point4d/CriticalPoint4dGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "blocks": [
    {
      "axes": [
        0
      ],
      "real": -1
    },
    {
      "axes": [
        1
      ],
      "real": 1
    },
    {
      "axes": [
        2,
        3
      ],
      "real": 1
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py critical-point-4d --example public.png
python evaluation/evaluate.py critical-point-4d --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/critical-point-4d.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
