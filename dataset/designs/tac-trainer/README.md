# tac-trainer

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tac-trainer/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tac-trainer` · **Catalog anchor** `4d2c38040daf-p007-31bc689ee2:1`

Tac-Trainer: A Visual Analytics System for IoT-based Racket Sports Training, p. 7, Fig. 6

**Drawing source**  [TacTrainerGlyph.vue](TacTrainerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "speed": 0.8818217534681011,
  "spin": 0.6897630150979047,
  "position": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tac-trainer --example public.png
node evaluation/evaluate.mjs tac-trainer --reference target.png --index 0
~~~
