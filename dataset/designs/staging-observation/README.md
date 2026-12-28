# staging-observation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/staging-observation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `staging-observation` · **Catalog anchor** `9082b6073af1-p007-ce8938478a:1`

Visual Verification of Cancer Staging for Therapy Decision Support, p. 7, Fig. 4

**Drawing source**  [StagingGlyph.vue](../_shared/staging/StagingGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sectors": [
    {
      "state": "T0",
      "percent": 0
    },
    {
      "state": "Tis",
      "percent": 0
    },
    {
      "state": "T1",
      "percent": 0
    },
    {
      "state": "T1a",
      "percent": 0
    },
    {
      "state": "T1b",
      "percent": 0
    },
    {
      "state": "T2",
      "percent": 100
    },
    {
      "state": "T3",
      "percent": 0
    },
    {
      "state": "T4a",
      "percent": 0
    },
    {
      "state": "T4b",
      "percent": 0
    },
    {
      "state": "absurd",
      "percent": 0
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs staging-observation --example public.png
node evaluation/evaluate.mjs staging-observation --reference target.png --index 0
~~~
