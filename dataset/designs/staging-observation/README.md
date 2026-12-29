# staging-observation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/staging-observation/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `staging-observation` · **Catalog anchor** `9082b6073af1-p007-ce8938478a:1`

Visual Verification of Cancer Staging for Therapy Decision Support, p. 7, Fig. 4

**Drawing source**  [StagingGlyph.vue](../_shared/staging/StagingGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs staging-observation --example public.png
node evaluation/evaluate.mjs staging-observation --reference target.png --index 0
~~~
