# tpflow-ring

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tpflow-ring` · **Anchor** `e83d069e8e69-p005-4de3c34869:1`

TPFlow: Progressive Partition and Multidimensional Pattern Extraction for Large-Scale Spatio-Temporal Data Analysis, p. 5, Fig. 4

**Drawing source**  [TpflowRingGlyph.vue](../../../dataset/glyphs/tpflow-ring/TpflowRingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "UNSEEN",
    "magnitude": 15.52782082530879,
    "parts": [
      {
        "id": "B",
        "weight": 7.851947227225919,
        "color": "#70b69e",
        "normalizedDeviations": [
          0.37086734261599097,
          -0.07359017248169808,
          0.2785701418337898,
          0.35785355377767725,
          0.12856404064940619,
          0.15506214839044197,
          null,
          0.7144824021587941,
          0.97207731477909,
          0.8545265742008148,
          -0.9165476514420803,
          -0.5768433717438,
          0.5177361110301364,
          -0.5258318490804441,
          0.6987986453345463,
          0.6348770880417944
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
python evaluation/evaluate.py tpflow-ring --example public.png
python evaluation/evaluate.py tpflow-ring --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tpflow-ring.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
