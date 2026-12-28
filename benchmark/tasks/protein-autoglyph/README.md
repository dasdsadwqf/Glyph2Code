# protein-autoglyph

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `protein-autoglyph` · **Anchor** `82e51f55aaf1-p007-5783ae1077:1`

Multivariate visualization using metric scaling, p. 7, Fig. 9

**Drawing source**  [ProteinAutoglyph.vue](../../../dataset/glyphs/protein-autoglyph/ProteinAutoglyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "levels": [
    6,
    5,
    6,
    6,
    1,
    0,
    5,
    1,
    3
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py protein-autoglyph --example public.png
python evaluation/evaluate.py protein-autoglyph --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/protein-autoglyph.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
