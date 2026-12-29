# maico-voice-lines

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maico-voice-lines/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `maico-voice-lines` · **Catalog anchor** `d29387e09875-p007-4d629ec49d:4`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 7, Fig. 5, panel d

**Drawing source**  [native-contiguous-strips.js](native-contiguous-strips.js) · [MaicoMusicGlyph.vue](../maico-pitch-strip/MaicoMusicGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maico-voice-lines --example public.png
node evaluation/evaluate.mjs maico-voice-lines --reference target.png --index 0
~~~
