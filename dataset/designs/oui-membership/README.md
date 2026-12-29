# oui-membership

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/oui-membership/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `oui-membership` · **Catalog anchor** `bcbb86ca1aca-p005-579f4b224a:1`

Oui! Outlier Interpretation on Multi-dimensional Data via Visual Analytics, p. 5, Fig. 2, panel a

**Drawing source**  [OuiMembershipGlyph.vue](OuiMembershipGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs oui-membership --example public.png
node evaluation/evaluate.mjs oui-membership --reference target.png --index 0
~~~
