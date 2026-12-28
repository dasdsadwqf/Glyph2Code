# event-token

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `event-token` · **Anchor** `c1765afb8d2e-p003-743e741e07:1`

Exploring Multivariate Event Sequences Using Rules, Aggregations, and Selections, p. 7, Fig. 10

**Drawing source**  [PublishedEventSequenceTile.vue](../../../dataset/glyphs/published-event-sequence-tile/PublishedEventSequenceTile.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "kind": "invite"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py event-token --example public.png
python evaluation/evaluate.py event-token --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/event-token.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
