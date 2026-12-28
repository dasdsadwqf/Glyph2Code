# connectedcharts-rectangle

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `connectedcharts-rectangle` · **Anchor** `c9fc7ec2e4e2-p006-3aa0f72117:1`

ConnectedCharts: Explicit Visualization of Relationships between Data Graphics, p. 6, Fig. 7, panel 底排中间

**Drawing source**  [ConnectedChartsRectangleGlyph.vue](../../../dataset/glyphs/connected-charts-rectangle/ConnectedChartsRectangleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "独立样例-1",
    "x": 71.40167725121277,
    "y": 70.37479483731543,
    "width": 43.5847178511314,
    "height": 62.472684455880845
  },
  "context": {
    "parameters": {
      "frame": [
        150,
        132
      ],
      "plot": [
        20,
        14,
        110,
        100
      ],
      "xDomain": [
        0,
        100
      ],
      "yDomain": [
        0,
        100
      ],
      "sizeMax": [
        100,
        100
      ],
      "maxPixelSize": [
        58,
        46
      ],
      "anchor": "center",
      "fill": "#59bde9",
      "background": "#ffffff"
    }
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py connectedcharts-rectangle --example public.png
python evaluation/evaluate.py connectedcharts-rectangle --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/connectedcharts-rectangle.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
