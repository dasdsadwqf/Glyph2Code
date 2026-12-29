# puresuggest-score

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/puresuggest-score/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `puresuggest-score` · **Catalog anchor** `2c67dee468d6-p006-bfe43ef70c:1`

PUREsuggest: Citation-based Literature Search and Visual Exploration with Keyword-controlled Rankings, p. 6, Fig. 5

**Drawing source**  [PureSuggestScoreGlyph.vue](PureSuggestScoreGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "kind": "author",
    "initials": "CM",
    "selectedPublications": [
      {
        "score": 36,
        "firstAuthor": true,
        "recent": true
      },
      {
        "score": 36,
        "firstAuthor": true,
        "recent": true
      },
      {
        "score": 24,
        "firstAuthor": false,
        "recent": false
      }
    ],
    "weighting": {
      "considerPublicationScore": true,
      "boostFirstAuthors": true,
      "boostRecentPublications": true
    }
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs puresuggest-score --example public.png
node evaluation/evaluate.mjs puresuggest-score --reference target.png --index 0
~~~
