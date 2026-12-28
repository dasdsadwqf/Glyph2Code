# capacity-distortion

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/capacity-distortion/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `capacity-distortion` · **Catalog anchor** `dc2a125c79a1-p011-f779d43265:1`

Interpreting High-Dimensional Projections With Capacity, p. 11, Fig. 8

**Drawing source**  [CapacityDistortionGlyph.vue](CapacityDistortionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs capacity-distortion --example public.png
node evaluation/evaluate.mjs capacity-distortion --reference target.png --index 0
~~~
