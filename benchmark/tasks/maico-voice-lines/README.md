# maico-voice-lines

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `maico-voice-lines` · **Anchor** `d29387e09875-p007-4d629ec49d:4`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 7, Fig. 5, panel d

**Drawing source**  [native-contiguous-strips.js](../../../dataset/glyphs/maico-voice-lines/native-contiguous-strips.js) · [MaicoMusicGlyph.vue](../../../dataset/glyphs/maico-music/MaicoMusicGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py maico-voice-lines --example public.png
python evaluation/evaluate.py maico-voice-lines --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/maico-voice-lines.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
