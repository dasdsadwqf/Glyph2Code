# bus-transfer-share

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/bus-transfer-share/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `bus-transfer-share` · **Catalog anchor** `af60248f8ee7-p006-354d2b0ed2:1`

Towards Better Bus Networks: A Visual Analytics Approach, p. 6, Fig. 4, panel E

**Drawing source**  [BusTransferShareGlyph.vue](BusTransferShareGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs bus-transfer-share --example public.png
node evaluation/evaluate.mjs bus-transfer-share --reference target.png --index 0
~~~
