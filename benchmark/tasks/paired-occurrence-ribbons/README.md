# paired-occurrence-ribbons

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `paired-occurrence-ribbons` · **Anchor** `b5933bfb0f02-p006-d514c54b0c:1`

Visualizing Co-occurrence of Events in Populations of Viral Genome Sequences, p. 6, Fig. 3, panel 独立说明图

**Drawing source**  [PairedOccurrenceGlyph.vue](../../../dataset/glyphs/paired-occurrence/PairedOccurrenceGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "paired": [
      [
        45,
        775
      ],
      [
        452,
        617
      ]
    ],
    "unpaired": [
      [
        627,
        900
      ],
      [
        433,
        1359
      ]
    ]
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py paired-occurrence-ribbons --example public.png
python evaluation/evaluate.py paired-occurrence-ribbons --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/paired-occurrence-ribbons.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
