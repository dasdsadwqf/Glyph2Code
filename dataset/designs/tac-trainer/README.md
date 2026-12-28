# tac-trainer

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tac-trainer` · **Catalog anchor** `4d2c38040daf-p007-31bc689ee2:1`

Tac-Trainer: A Visual Analytics System for IoT-based Racket Sports Training, p. 7, Fig. 6

**Drawing source**  [TacTrainerGlyph.vue](../../glyphs/tac-trainer/TacTrainerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "speed": 0.8818217534681011,
  "spin": 0.6897630150979047,
  "position": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tac-trainer --example public.png
python evaluation/evaluate.py tac-trainer --reference target.png --index 0
~~~
