# poem-vowel-grid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/poem-vowel-grid/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `poem-vowel-grid` · **Catalog anchor** `9824dd305a54-p005-6b84545d5b:1`

Rule-based Visual Mappings - with a Case Study on Poetry Visualization, p. 5, Fig. Figure 2, panel b

**Drawing source**  [PoemVowelGridGlyph.vue](PoemVowelGridGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs poem-vowel-grid --example public.png
node evaluation/evaluate.mjs poem-vowel-grid --reference target.png --index 0
~~~
