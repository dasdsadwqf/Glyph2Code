# tax-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tax-node/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tax-node` · **Catalog anchor** `f97cfc7ea5a1-p006-b451beb0a5:1`

TaxThemis: Interactive Mining and Exploration of Suspicious Tax Evasion Groups, p. 6, Fig. 4

**Drawing source**  [TaxNodeGlyph.vue](TaxNodeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "entityId": "test-taxpayer",
    "entityType": "investor",
    "profit": {
      "status": "known",
      "value": 3033.6382181861477
    },
    "crimeRecord": false
  },
  "context": {
    "inputKind": "record",
    "entityType": "taxpayer",
    "displayFill": "#ffffff",
    "crimeRecord": false
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tax-node --example public.png
node evaluation/evaluate.mjs tax-node --reference target.png --index 0
~~~
