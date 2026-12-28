# bus-transfer-share

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `bus-transfer-share` · **Catalog anchor** `af60248f8ee7-p006-354d2b0ed2:1`

Towards Better Bus Networks: A Visual Analytics Approach, p. 6, Fig. 4, panel E

**Drawing source**  [BusTransferShareGlyph.vue](../../glyphs/bus-transfer-share/BusTransferShareGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py bus-transfer-share --example public.png
python evaluation/evaluate.py bus-transfer-share --reference target.png --index 0
~~~
