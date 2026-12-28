# puresuggest-score

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/puresuggest-score/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `puresuggest-score` · **Catalog anchor** `2c67dee468d6-p006-bfe43ef70c:1`

PUREsuggest: Citation-based Literature Search and Visual Exploration with Keyword-controlled Rankings, p. 6, Fig. 5

**Drawing source**  [PureSuggestScoreGlyph.vue](PureSuggestScoreGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs puresuggest-score --example public.png
node evaluation/evaluate.mjs puresuggest-score --reference target.png --index 0
~~~
