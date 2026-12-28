# keywordmap-rank

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `keywordmap-rank` · **Catalog anchor** `5e7c6b1d2075-p008-b58e259432:1`

KeywordMap: Attention-based Visual Exploration for Keyword Analysis, p. 8, Fig. 6, panel A

**Drawing source**  [KeywordMapGlyph.vue](KeywordMapGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "ranks": [
    0.18645444960821744,
    0.9648792692185226,
    0.8212650717325513
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs keywordmap-rank --example public.png
node evaluation/evaluate.mjs keywordmap-rank --reference target.png --index 0
~~~
