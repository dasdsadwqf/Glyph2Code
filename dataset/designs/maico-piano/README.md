# maico-piano

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maico-piano/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `maico-piano` · **Catalog anchor** `d29387e09875-p010-e219063501:1`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 10, Fig. 9, panel F♯ 参照音列

**Drawing source**  [PianoRollGlyph.vue](PianoRollGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"notes":[[58,0,6],[59,0,4],[57,4,5],[56,5,7],[58,6,8],[57,7,8],[58,8,12],[59,8,11],[59,11,14],[55,12,18],[61,16,21],[53,18,20],[57,20,24],[61,21,24],[55,24,26],[64,25,29],[53,26,27],[50,27,40],[63,29,31],[61,31,32],[61,33,36],[66,36,37],[57,37,39],[64,39,40],[62,40,44],[63,40,42],[59,42,47],[60,44,48],[63,47,48],[58,48,64],[64,48,49],[68,49,50],[68,50,51],[63,52,54],[68,54,55],[63,55,56],[66,56,57],[64,57,58],[68,58,59],[66,60,62],[66,62,63],[66,63,64]],"baseKey":6,"steps":64}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maico-piano --example public.png
node evaluation/evaluate.mjs maico-piano --reference target.png --index 0
~~~
