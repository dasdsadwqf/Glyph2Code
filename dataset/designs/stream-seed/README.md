# stream-seed

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/stream-seed/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `stream-seed` · **Catalog anchor** `ba80062e5f35-p005-f6759d09c3:1`

Automatic Stream Surface Seeding: A Feature Centered Approach, p. 5, Fig. 4

**Drawing source**  [StreamSeedGlyph.vue](StreamSeedGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "arrows": [
    {
      "origin": [
        157,
        157
      ],
      "bearing": 302.057,
      "length": 116.812,
      "headFraction": 0.34671,
      "shaftRatio": 0.05779,
      "headRatio": 0.15409,
      "tilt": 0.08,
      "lightSide": 1,
      "clipped": false
    }
  ],
  "panel": "left",
  "occluded": false
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs stream-seed --example public.png
node evaluation/evaluate.mjs stream-seed --reference target.png --index 0
~~~
