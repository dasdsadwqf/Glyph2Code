# keywordmap-rank

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/keywordmap-rank/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `keywordmap-rank` · **Catalog anchor** `5e7c6b1d2075-p008-b58e259432:1`

KeywordMap: Attention-based Visual Exploration for Keyword Analysis, p. 8, Fig. 6, panel A

**Drawing source**  [KeywordMapGlyph.vue](KeywordMapGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "ranks": [
    0.18645444960821744,
    0.9648792692185226,
    0.8212650717325513
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs keywordmap-rank --example public.png
node evaluation/evaluate.mjs keywordmap-rank --reference target.png --index 0
~~~
