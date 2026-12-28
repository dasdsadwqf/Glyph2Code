# maico-voice-lines

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maico-voice-lines/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `maico-voice-lines` · **Catalog anchor** `d29387e09875-p007-4d629ec49d:4`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 7, Fig. 5, panel d

**Drawing source**  [native-contiguous-strips.js](native-contiguous-strips.js) · [MaicoMusicGlyph.vue](../maico-pitch-strip/MaicoMusicGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maico-voice-lines --example public.png
node evaluation/evaluate.mjs maico-voice-lines --reference target.png --index 0
~~~
