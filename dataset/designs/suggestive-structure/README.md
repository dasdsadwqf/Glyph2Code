# suggestive-structure

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/suggestive-structure/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `suggestive-structure` · **Catalog anchor** `8aa55e1e4202-p005-8edaaf7e2f:1`

Structure-Based Suggestive Exploration: A New Approach for Effective Exploration of Large Networks, p. 5, Fig. 3

**Drawing source**  [SuggestiveGlyph.vue](../_shared/suggestive/SuggestiveGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "role": "example",
  "tones": [
    0,
    2,
    3,
    0
  ],
  "edges": [
    false,
    false,
    true,
    false,
    true,
    true
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs suggestive-structure --example public.png
node evaluation/evaluate.mjs suggestive-structure --reference target.png --index 0
~~~
