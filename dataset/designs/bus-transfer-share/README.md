# bus-transfer-share

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/bus-transfer-share/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `bus-transfer-share` · **Catalog anchor** `af60248f8ee7-p006-354d2b0ed2:1`

Towards Better Bus Networks: A Visual Analytics Approach, p. 6, Fig. 4, panel E

**Drawing source**  [BusTransferShareGlyph.vue](BusTransferShareGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs bus-transfer-share --example public.png
node evaluation/evaluate.mjs bus-transfer-share --reference target.png --index 0
~~~
