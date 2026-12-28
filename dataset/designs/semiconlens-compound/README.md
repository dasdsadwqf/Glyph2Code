# semiconlens-compound

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `semiconlens-compound` · **Catalog anchor** `bf2ff82bfc5a-p006-37eeaf277e:1`

SemiConLens: Visual Analytics for 2D Semiconductor Discovery, p. 6, Fig. 3

**Drawing source**  [SemiConLensGlyph.vue](SemiConLensGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "clusterColor": "#a0cbe8",
  "properties": [
    {
      "radius": 0.43304,
      "influences": [
        -0.29458,
        -0.3983,
        0.16309,
        0.33164,
        0.34461
      ]
    },
    {
      "radius": 0.28394,
      "influences": [
        -0.20382,
        -0.17141,
        0.28626,
        -0.52147,
        0.2733
      ]
    },
    {
      "radius": 0.25152,
      "influences": [
        0.20847,
        0.16309,
        0.26033,
        0.20847,
        0.34461
      ]
    }
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs semiconlens-compound --example public.png
node evaluation/evaluate.mjs semiconlens-compound --reference target.png --index 0
~~~
