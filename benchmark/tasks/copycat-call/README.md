# copycat-call

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `copycat-call` · **Anchor** `38d351e3fddb-p005-5057801249:1`

Visualization for Diagnostic Review of Copy Number Variants in Complex DNA Sequencing Data, p. 5, Fig. 3

**Drawing source**  [CopycatGlyph.vue](../../../dataset/glyphs/copycat/CopycatGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "geneCovered": true,
  "exonFraction": 0.042222222222222036,
  "coverage": [
    0.25267320552690437,
    0.19005582719781405,
    -0.04697331264654008,
    0.12431952842317039,
    0.10392459721581411
  ],
  "present": [
    false,
    true,
    true,
    true,
    false,
    false,
    false,
    true
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py copycat-call --example public.png
python evaluation/evaluate.py copycat-call --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/copycat-call.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
