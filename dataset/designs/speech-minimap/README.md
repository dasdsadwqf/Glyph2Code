# speech-minimap

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/speech-minimap/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `speech-minimap` · **Catalog anchor** `eeafe97c3404-p008-e96773408d:14`

SpeechCompass: Enhancing Mobile Captioning with Diarization and Directional Guidance via Multi-Microphone Localization, p. 8, Fig. 7

**Drawing source**  [SpeechCompassGlyph.vue](../_shared/speech-compass/SpeechCompassGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "angle": 175.2588816571263,
  "suppressed": []
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs speech-minimap --example public.png
node evaluation/evaluate.mjs speech-minimap --reference target.png --index 0
~~~
