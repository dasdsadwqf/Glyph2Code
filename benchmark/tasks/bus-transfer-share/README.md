# bus-transfer-share

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `bus-transfer-share` · **Anchor** `af60248f8ee7-p006-354d2b0ed2:1`

Towards Better Bus Networks: A Visual Analytics Approach, p. 6, Fig. 4, panel E

**Drawing source**  [BusTransferShareGlyph.vue](../../../dataset/glyphs/bus-transfer-share/BusTransferShareGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "route": "Route #a",
    "direction": "outgoing",
    "flow": {
      "kind": "ratio",
      "share": 0.3512683501519678
    }
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py bus-transfer-share --example public.png
python evaluation/evaluate.py bus-transfer-share --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/bus-transfer-share.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
