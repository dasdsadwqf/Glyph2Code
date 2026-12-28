# staging-comparison

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/staging-comparison/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `staging-comparison` · **Catalog anchor** `9082b6073af1-p007-a9b13d708e:2`

Visual Verification of Cancer Staging for Therapy Decision Support, p. 7, Fig. 6, panel b

**Drawing source**  [StagingGlyph.vue](../_shared/staging/StagingGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs staging-comparison --example public.png
node evaluation/evaluate.mjs staging-comparison --reference target.png --index 0
~~~
