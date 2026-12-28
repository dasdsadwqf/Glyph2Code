# noodles

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `noodles` · **Anchor** `cad7aa6d8b6a-p006-51573d6747:1`

Visualization and Visual Analysis of Ensemble Data: A Survey, p. 6, Fig. 7, panel a，最后一构造阶段

**Drawing source**  [projection-reference.js](../../../dataset/glyphs/noodles/projection-reference.js) · [NoodlesGlyph.vue](../../../dataset/glyphs/noodles/NoodlesGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "new-ensemble-8",
    "values": [
      -5,
      -3.6,
      -2.8,
      -2,
      -1.4,
      -0.75,
      -0.5,
      -0.25,
      0.2,
      0.44,
      0.68,
      0.9,
      1.45,
      2.1,
      2.8,
      3.5,
      4.25,
      5
    ]
  },
  "context": {
    "parameters": {
      "globalMaxDeviation": 10,
      "rankShadeDivisor": 18,
      "outerRankLimit": null
    }
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py noodles --example public.png
python evaluation/evaluate.py noodles --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/noodles.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
