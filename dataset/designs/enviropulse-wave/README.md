# enviropulse-wave

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/enviropulse-wave/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `enviropulse-wave` · **Catalog anchor** `7c058a6de7fa-p006-1533648af0:4`

EnviroPulse: Providing Feedback about the Expected Affective Valence of the Environment, p. 6, Fig. 5

**Drawing source**  [EnviroPulseGlyph.vue](../_shared/enviro-pulse/EnviroPulseGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valenceClass": "positive"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs enviropulse-wave --example public.png
node evaluation/evaluate.mjs enviropulse-wave --reference target.png --index 0
~~~
