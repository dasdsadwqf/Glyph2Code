# enviropulse-radar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/enviropulse-radar/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `enviropulse-radar` · **Catalog anchor** `7c058a6de7fa-p006-1533648af0:13`

EnviroPulse: Providing Feedback about the Expected Affective Valence of the Environment, p. 6, Fig. 5

**Drawing source**  [EnviroPulseGlyph.vue](../_shared/enviro-pulse/EnviroPulseGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "valence": 0.51,
  "factors": [
    0.8975210690846448,
    0.8334286719535748,
    0.9824575790846817,
    0.8702725703223959,
    0.8784844547006606,
    0.8693085542855792
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs enviropulse-radar --example public.png
node evaluation/evaluate.mjs enviropulse-radar --reference target.png --index 0
~~~
