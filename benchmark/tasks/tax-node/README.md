# tax-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tax-node` · **Anchor** `f97cfc7ea5a1-p006-b451beb0a5:1`

TaxThemis: Interactive Mining and Exploration of Suspicious Tax Evasion Groups, p. 6, Fig. 4

**Drawing source**  [TaxNodeGlyph.vue](../../../dataset/glyphs/tax-node/TaxNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tax-node --example public.png
python evaluation/evaluate.py tax-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tax-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
