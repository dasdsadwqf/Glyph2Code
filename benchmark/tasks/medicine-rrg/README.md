# medicine-rrg

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `medicine-rrg` · **Anchor** `f2659782a724-p004-19666c5a21:1`

Visualization of Medicine Prescription Behavior, p. 4, Fig. 4

**Drawing source**  [MedicineRrgGlyph.vue](../../../dataset/glyphs/medicine-rrg/MedicineRrgGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py medicine-rrg --example public.png
python evaluation/evaluate.py medicine-rrg --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/medicine-rrg.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
