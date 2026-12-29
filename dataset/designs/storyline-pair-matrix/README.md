# storyline-pair-matrix

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/storyline-pair-matrix/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `storyline-pair-matrix` · **Catalog anchor** `99b5b1bf3baf-p011-a4f631ef15:1`

The Story(line) So Far: A Survey on Storyline Visualization, p. 11, Fig. 14

**Drawing source**  [StorylinePairMatrixGlyph.vue](StorylinePairMatrixGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs storyline-pair-matrix --example public.png
node evaluation/evaluate.mjs storyline-pair-matrix --reference target.png --index 0
~~~
