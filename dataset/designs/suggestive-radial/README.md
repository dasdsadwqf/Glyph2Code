# suggestive-radial

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/suggestive-radial/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `suggestive-radial` · **Catalog anchor** `8aa55e1e4202-p005-249c003e82:1`

Structure-Based Suggestive Exploration: A New Approach for Effective Exploration of Large Networks, p. 5, Fig. 4, panel a

**Drawing source**  [SuggestiveGlyph.vue](../_shared/suggestive/SuggestiveGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lengths": [
    0.71449,
    0.42868,
    0.5716,
    0.85741,
    0.57161,
    0.71451,
    0.4287,
    0.5716
  ],
  "totalTone": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs suggestive-radial --example public.png
node evaluation/evaluate.mjs suggestive-radial --reference target.png --index 0
~~~
