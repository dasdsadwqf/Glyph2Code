# speech-arrow

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `speech-arrow` · **Anchor** `eeafe97c3404-p008-e96773408d:1`

SpeechCompass: Enhancing Mobile Captioning with Diarization and Directional Guidance via Multi-Microphone Localization, p. 8, Fig. 7, panel A

**Drawing source**  [SpeechCompassGlyph.vue](../../../dataset/glyphs/speech-compass/SpeechCompassGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "angle": 89.5439790395089
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py speech-arrow --example public.png
python evaluation/evaluate.py speech-arrow --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/speech-arrow.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
