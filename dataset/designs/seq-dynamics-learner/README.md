# seq-dynamics-learner

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/seq-dynamics-learner/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `seq-dynamics-learner` · **Catalog anchor** `42e1c9c7ff93-p006-cce297e67b:1`

SeqDynamics: Visual Analytics for Evaluating Online Problem-solving Dynamics, p. 6, Fig. 3, panel a

**Drawing source**  [SeqDynamicsGlyph.vue](../_shared/seq-dynamics/SeqDynamicsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "submissions": 3.9634174,
  "solved": 0.5839507,
  "hardShare": 0.225,
  "delay": 0.12778,
  "activity": 0.71667,
  "variety": 7
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs seq-dynamics-learner --example public.png
node evaluation/evaluate.mjs seq-dynamics-learner --reference target.png --index 0
~~~
