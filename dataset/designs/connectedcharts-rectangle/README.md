# connectedcharts-rectangle

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/connectedcharts-rectangle/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `connectedcharts-rectangle` · **Catalog anchor** `c9fc7ec2e4e2-p006-3aa0f72117:1`

ConnectedCharts: Explicit Visualization of Relationships between Data Graphics, p. 6, Fig. 7, panel 底排中间

**Drawing source**  [ConnectedChartsRectangleGlyph.vue](ConnectedChartsRectangleGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs connectedcharts-rectangle --example public.png
node evaluation/evaluate.mjs connectedcharts-rectangle --reference target.png --index 0
~~~
