# eye-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/eye-flower/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

This example uses source artwork. [Restore it locally](../../../PROTOCOL.md#local-artwork) with your own document.

**Design** `eye-flower` · **Catalog anchor** `091e4e05570d-p002-8c63a7d821:1`

Active Gaze Labeling: Visualization for Trust Building, p. 2, Fig. 1

**Drawing source**  [EyeFlowerGlyph.vue](EyeFlowerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "confidence": [
    0.2784,
    0.102,
    0.2405,
    0.0602,
    0.0,
    0.0,
    0.0,
    0.0649,
    0.2517
  ],
  "threshold": 0.02,
  "rotation": 0.074,
  "innerMode": "clipped"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/rendering/assets.py /path/to/private-copies --stream eye-flower | node evaluation/evaluate.mjs eye-flower --artwork-stdin --example public.png
python evaluation/rendering/assets.py /path/to/private-copies --stream eye-flower | node evaluation/evaluate.mjs eye-flower --artwork-stdin --reference target.png --index 0
~~~
