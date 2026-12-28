# oui-membership

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `oui-membership` · **Catalog anchor** `bcbb86ca1aca-p005-579f4b224a:1`

Oui! Outlier Interpretation on Multi-dimensional Data via Visual Analytics, p. 5, Fig. 2, panel a

**Drawing source**  [OuiMembershipGlyph.vue](../../glyphs/oui-membership/OuiMembershipGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "demo",
    "members": [
      "A",
      "B"
    ]
  },
  "context": {
    "algorithmIds": [
      "B",
      "C",
      "A"
    ]
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py oui-membership --example public.png
python evaluation/evaluate.py oui-membership --reference target.png --index 0
~~~
