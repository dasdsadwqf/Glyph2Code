# speech-edge

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/speech-edge/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `speech-edge` · **Catalog anchor** `eeafe97c3404-p008-e96773408d:17`

SpeechCompass: Enhancing Mobile Captioning with Diarization and Directional Guidance via Multi-Microphone Localization, p. 8, Fig. 7

**Drawing source**  [SpeechCompassEdgeBoundary.js](SpeechCompassEdgeBoundary.js) · [SpeechCompassGlyph.vue](../_shared/speech-compass/SpeechCompassGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "azimuth": 180,
  "confidence": 0.86353569481581
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs speech-edge --example public.png
node evaluation/evaluate.mjs speech-edge --reference target.png --index 0
~~~
