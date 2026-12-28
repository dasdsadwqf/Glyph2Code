# semiconlens-radar

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `semiconlens-radar` · **Catalog anchor** `bf2ff82bfc5a-p007-f9b435aa29:3`

SemiConLens: Visual Analytics for 2D Semiconductor Discovery, p. 7, Fig. 4, panel C

**Drawing source**  [SemiConLensAlternativeGlyph.vue](../_shared/semi-con-lens-alternative/SemiConLensAlternativeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.6965,
    0.5528,
    0.4357,
    0.3372,
    0.5368,
    0.26,
    0.4304,
    0.5687
  ],
  "solidMarkers": [
    false,
    true,
    true,
    true,
    false,
    true,
    false,
    true
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs semiconlens-radar --example public.png
node evaluation/evaluate.mjs semiconlens-radar --reference target.png --index 0
~~~
