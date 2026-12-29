# medicine-rrg

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/medicine-rrg/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `medicine-rrg` · **Catalog anchor** `f2659782a724-p004-19666c5a21:1`

Visualization of Medicine Prescription Behavior, p. 4, Fig. 4

**Drawing source**  [MedicineRrgGlyph.vue](MedicineRrgGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs medicine-rrg --example public.png
node evaluation/evaluate.mjs medicine-rrg --reference target.png --index 0
~~~
