# keyword-total-count

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `keyword-total-count` · **Catalog anchor** `fbd986c71641-p007-b407efe7a1:2`

Visualization as Seen through its Research Paper Keywords, p. 7, Fig. Table 6

**Drawing source**  [KeywordTrendGlyph.vue](../_shared/keyword-trend/KeywordTrendGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 175
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs keyword-total-count --example public.png
node evaluation/evaluate.mjs keyword-total-count --reference target.png --index 0
~~~
