# staging-comparison

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/staging-comparison/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `staging-comparison` · **Catalog anchor** `9082b6073af1-p007-a9b13d708e:2`

Visual Verification of Cancer Staging for Therapy Decision Support, p. 7, Fig. 6, panel b

**Drawing source**  [StagingGlyph.vue](../_shared/staging/StagingGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "sectors": [
    {
      "state": "M0",
      "clinical": 1.0,
      "estimated": 0.871
    },
    {
      "state": "M1",
      "clinical": 0.0,
      "estimated": 0.129
    }
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs staging-comparison --example public.png
node evaluation/evaluate.mjs staging-comparison --reference target.png --index 0
~~~
