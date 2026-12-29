# poetry-radial

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/poetry-radial/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `poetry-radial` · **Catalog anchor** `65c555fb304b-p003-a4ae973b81:1`

Comparing Three Designs of Macro-Glyphs for Poetry Visualization, p. 3, Fig. 2, panel a

**Drawing source**  [PoetryRadialGlyph.vue](PoetryRadialGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "vowels": [
    {
      "frontness": 2,
      "height": 2,
      "rounded": false
    },
    {
      "frontness": 2,
      "height": 0,
      "rounded": false
    },
    {
      "frontness": 1,
      "height": 1,
      "rounded": false
    },
    {
      "frontness": 2,
      "height": 0,
      "rounded": false
    },
    {
      "frontness": 1,
      "height": 1,
      "rounded": false
    },
    {
      "frontness": 1,
      "height": 1,
      "rounded": false
    },
    {
      "frontness": 2,
      "height": 2,
      "rounded": false
    },
    {
      "frontness": 0,
      "height": 0,
      "rounded": true
    }
  ],
  "mode": "height-color"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs poetry-radial --example public.png
node evaluation/evaluate.mjs poetry-radial --reference target.png --index 0
~~~
