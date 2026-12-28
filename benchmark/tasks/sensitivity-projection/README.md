# sensitivity-projection

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `sensitivity-projection` · **Anchor** `50d879ca0371-p009-9db9c2b2be:1`

The Generalized Sensitivity Scatterplot, p. 9, Fig. 10

**Drawing source**  [SensitivityProjectionGlyph.vue](../../../dataset/glyphs/sensitivity-projection/SensitivityProjectionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "point": [
      4.914337158203125,
      5.540316263834636
    ],
    "sensitivities": [
      {
        "id": "Z1",
        "vector": [
          1,
          0.6666667244992852
        ]
      }
    ]
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py sensitivity-projection --example public.png
python evaluation/evaluate.py sensitivity-projection --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/sensitivity-projection.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
