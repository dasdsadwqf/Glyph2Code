# storyline-pair-matrix

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `storyline-pair-matrix` · **Catalog anchor** `99b5b1bf3baf-p011-a4f631ef15:1`

The Story(line) So Far: A Survey on Storyline Visualization, p. 11, Fig. 14

**Drawing source**  [StorylinePairMatrixGlyph.vue](../../glyphs/storyline-pair-matrix/StorylinePairMatrixGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "left": {
    "upper": "amber",
    "lower": "rose"
  },
  "right": {
    "upper": "amber",
    "lower": "blue"
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py storyline-pair-matrix --example public.png
python evaluation/evaluate.py storyline-pair-matrix --reference target.png --index 0
~~~
