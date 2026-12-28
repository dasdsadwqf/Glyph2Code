# speech-minimap

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `speech-minimap` · **Catalog anchor** `eeafe97c3404-p008-e96773408d:14`

SpeechCompass: Enhancing Mobile Captioning with Diarization and Directional Guidance via Multi-Microphone Localization, p. 8, Fig. 7

**Drawing source**  [SpeechCompassGlyph.vue](../_shared/speech-compass/SpeechCompassGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "angle": 175.2588816571263,
  "suppressed": []
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs speech-minimap --example public.png
node evaluation/evaluate.mjs speech-minimap --reference target.png --index 0
~~~
