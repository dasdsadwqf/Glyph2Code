# capacity-distortion

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/capacity-distortion/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `capacity-distortion` · **Catalog anchor** `dc2a125c79a1-p011-f779d43265:1`

Interpreting High-Dimensional Projections With Capacity, p. 11, Fig. 8

**Drawing source**  [CapacityDistortionGlyph.vue](CapacityDistortionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "counts": [
      [
        24,
        0,
        40
      ],
      [
        35,
        16,
        30
      ],
      [
        0,
        0,
        49
      ]
    ],
    "id": "capacity-figure8-table"
  },
  "context": {
    "parameters": {
      "scale": 10
    }
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs capacity-distortion --example public.png
node evaluation/evaluate.mjs capacity-distortion --reference target.png --index 0
~~~
