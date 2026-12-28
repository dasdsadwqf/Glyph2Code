# puresuggest-score

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `puresuggest-score` · **Anchor** `2c67dee468d6-p006-bfe43ef70c:1`

PUREsuggest: Citation-based Literature Search and Visual Exploration with Keyword-controlled Rankings, p. 6, Fig. 5

**Drawing source**  [PureSuggestScoreGlyph.vue](../../../dataset/glyphs/pure-suggest-score/PureSuggestScoreGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py puresuggest-score --example public.png
python evaluation/evaluate.py puresuggest-score --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/puresuggest-score.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
