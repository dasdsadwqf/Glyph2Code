# speech-gaze

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/speech-gaze/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `speech-gaze` · **Catalog anchor** `5eaf6eb546f2-p002-77c27b4ef1:12`

SpeechMirror: A Multimodal Visual Analytics System for Personalized Reflection of Online Public Speaking Effectiveness, p. 2, Fig. 1

**Drawing source**  [SpeechGazeGlyph.vue](SpeechGazeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"cells":[{"ring":11,"sector":13,"opacity":0.18824},{"ring":12,"sector":11,"opacity":0.19216},{"ring":12,"sector":13,"opacity":0.18431},{"ring":13,"sector":11,"opacity":0.18431},{"ring":13,"sector":14,"opacity":0.19216},{"ring":14,"sector":9,"opacity":0.18824},{"ring":14,"sector":10,"opacity":0.35686},{"ring":14,"sector":12,"opacity":0.36078},{"ring":14,"sector":14,"opacity":0.19216},{"ring":14,"sector":15,"opacity":0.19216},{"ring":14,"sector":16,"opacity":0.18039},{"ring":15,"sector":9,"opacity":0.18431},{"ring":15,"sector":10,"opacity":0.19216},{"ring":15,"sector":11,"opacity":0.19216},{"ring":15,"sector":12,"opacity":0.18824},{"ring":15,"sector":13,"opacity":0.18824},{"ring":15,"sector":14,"opacity":0.55686},{"ring":15,"sector":15,"opacity":0.70588},{"ring":15,"sector":16,"opacity":0.18824},{"ring":16,"sector":9,"opacity":0.54902},{"ring":16,"sector":10,"opacity":0.37647},{"ring":16,"sector":11,"opacity":0.19608},{"ring":16,"sector":12,"opacity":0.18824},{"ring":16,"sector":13,"opacity":0.18431},{"ring":16,"sector":14,"opacity":0.18824},{"ring":17,"sector":11,"opacity":0.18824},{"ring":17,"sector":12,"opacity":0.37647},{"ring":18,"sector":9,"opacity":0.41569},{"ring":18,"sector":10,"opacity":0.38824},{"ring":18,"sector":13,"opacity":0.53725},{"ring":18,"sector":15,"opacity":0.18824},{"ring":19,"sector":12,"opacity":0.19608},{"ring":19,"sector":14,"opacity":0.36078}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs speech-gaze --example public.png
node evaluation/evaluate.mjs speech-gaze --reference target.png --index 0
~~~
