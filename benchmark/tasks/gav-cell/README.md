# gav-cell

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `gav-cell` · **Anchor** `1285b923d0fa-p004-f24a182e20:2`

Geovisual analytics for self-organizing network data, p. 4, Fig. 5, panel b

**Drawing source**  [GavCellGlyph.vue](../../../dataset/glyphs/gav-cell/GavCellGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "outline": [
    1,
    1
  ],
  "selectedServing": true,
  "selectedTarget": true,
  "flags": {
    "relationChanged": true,
    "pciChanged": true,
    "extremeCell": true,
    "servingExtreme": true,
    "targetExtreme": true
  },
  "cgi": 452,
  "pci": 370,
  "previousPCI": 2
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py gav-cell --example public.png
python evaluation/evaluate.py gav-cell --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/gav-cell.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
