# speech-arrow

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `speech-arrow` · **Catalog anchor** `eeafe97c3404-p008-e96773408d:1`

SpeechCompass: Enhancing Mobile Captioning with Diarization and Directional Guidance via Multi-Microphone Localization, p. 8, Fig. 7, panel A

**Drawing source**  [SpeechCompassGlyph.vue](../../glyphs/speech-compass/SpeechCompassGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "angle": 89.5439790395089
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py speech-arrow --example public.png
python evaluation/evaluate.py speech-arrow --reference target.png --index 0
~~~
