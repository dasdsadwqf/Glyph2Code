# poem-vowel-grid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/poem-vowel-grid/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `poem-vowel-grid` · **Catalog anchor** `9824dd305a54-p005-6b84545d5b:1`

Rule-based Visual Mappings - with a Case Study on Poetry Visualization, p. 5, Fig. Figure 2, panel b

**Drawing source**  [PoemVowelGridGlyph.vue](PoemVowelGridGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "current": {
      "frontness": 0,
      "height": 0,
      "rounded": true
    },
    "previous": null
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs poem-vowel-grid --example public.png
node evaluation/evaluate.mjs poem-vowel-grid --reference target.png --index 0
~~~
