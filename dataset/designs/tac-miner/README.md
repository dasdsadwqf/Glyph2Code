# tac-miner

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tac-miner` · **Catalog anchor** `a34ba5f72e3f-p007-6418698485:1`

Tac-Miner: Visual Tactic Mining for Multiple Table Tennis Matches, p. 7, Fig. 5

**Drawing source**  [TacMinerGlyph.vue](TacMinerGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tac-miner --example public.png
node evaluation/evaluate.mjs tac-miner --reference target.png --index 0
~~~
