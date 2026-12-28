# medicine-rrg

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/medicine-rrg/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `medicine-rrg` · **Catalog anchor** `f2659782a724-p004-19666c5a21:1`

Visualization of Medicine Prescription Behavior, p. 4, Fig. 4

**Drawing source**  [MedicineRrgGlyph.vue](MedicineRrgGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "f2659782a724-p004-19666c5a21:1",
    "focus": {
      "role": "physician",
      "id": "d1"
    },
    "prescriptions": [
      {
        "physician": "d1",
        "patient": "p1",
        "medicine": "m1"
      },
      {
        "physician": "d1",
        "patient": "p1",
        "medicine": "m2"
      }
    ],
    "selections": {
      "physician": [
        "d1"
      ],
      "patient": [
        "p1"
      ],
      "medicine": [
        "m1",
        "m2"
      ]
    }
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs medicine-rrg --example public.png
node evaluation/evaluate.mjs medicine-rrg --reference target.png --index 0
~~~
