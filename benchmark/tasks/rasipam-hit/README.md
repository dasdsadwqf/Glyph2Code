# rasipam-hit

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rasipam-hit` · **Anchor** `52c22e6bfdcb-p006-874034a7a8:1`

RASIPAM: Interactive Pattern Mining of Multivariate Event Sequences in Racket Sports, p. 6, Fig. 8, panel left

**Drawing source**  [RasipamHitGlyph.vue](../../../dataset/glyphs/rasipam-hit/RasipamHitGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "sport": "badminton",
    "technique": "Sma",
    "heightLevel": 2,
    "courtCell": {
      "row": 1,
      "column": 1
    },
    "frequencies": {
      "position": "100",
      "technique": "100",
      "secondary": "50-to-99"
    }
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rasipam-hit --example public.png
python evaluation/evaluate.py rasipam-hit --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/rasipam-hit.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
