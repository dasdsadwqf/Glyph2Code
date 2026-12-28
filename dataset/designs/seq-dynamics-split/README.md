# seq-dynamics-split

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/seq-dynamics-split/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `seq-dynamics-split` · **Catalog anchor** `42e1c9c7ff93-p006-c923c26311:2`

SeqDynamics: Visual Analytics for Evaluating Online Problem-solving Dynamics, p. 6, Fig. 4, panel b

**Drawing source**  [SeqDynamicsGlyph.vue](../_shared/seq-dynamics/SeqDynamicsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "submissions": 3.0044444,
  "solved": 1.500625,
  "hardShare": 0.11667,
  "delay": 0.16944,
  "activity": 0.28611,
  "variety": 7
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs seq-dynamics-split --example public.png
node evaluation/evaluate.mjs seq-dynamics-split --reference target.png --index 0
~~~
