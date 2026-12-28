# keyword-annual-trend

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `keyword-annual-trend` · **Catalog anchor** `fbd986c71641-p007-b407efe7a1:1`

Visualization as Seen through its Research Paper Keywords, p. 7, Fig. Table 6

**Drawing source**  [KeywordTrendGlyph.vue](../_shared/keyword-trend/KeywordTrendGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    4,
    5,
    7,
    10,
    6,
    5,
    4,
    8,
    12,
    14,
    10,
    13,
    17,
    18,
    19,
    23
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs keyword-annual-trend --example public.png
node evaluation/evaluate.mjs keyword-annual-trend --reference target.png --index 0
~~~
