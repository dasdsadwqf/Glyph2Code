# tac-miner

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tac-miner` · **Anchor** `a34ba5f72e3f-p007-6418698485:1`

Tac-Miner: Visual Tactic Mining for Multiple Table Tennis Matches, p. 7, Fig. 5

**Drawing source**  [TacMinerGlyph.vue](../../../dataset/glyphs/tac-miner/TacMinerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "id": "benchmark-stroke",
  "player": null,
  "placement": {
    "kind": "cell",
    "row": 1,
    "column": 0
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tac-miner --example public.png
python evaluation/evaluate.py tac-miner --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tac-miner.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
