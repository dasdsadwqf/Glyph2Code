# maico-voice-lines

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `maico-voice-lines` · **Catalog anchor** `d29387e09875-p007-4d629ec49d:4`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 7, Fig. 5, panel d

**Drawing source**  [native-contiguous-strips.js](../../glyphs/maico-voice-lines/native-contiguous-strips.js) · [MaicoMusicGlyph.vue](../../glyphs/maico-music/MaicoMusicGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py maico-voice-lines --example public.png
python evaluation/evaluate.py maico-voice-lines --reference target.png --index 0
~~~
