# seq-dynamics-radar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/seq-dynamics-radar/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `seq-dynamics-radar` · **Catalog anchor** `42e1c9c7ff93-p006-c923c26311:1`

SeqDynamics: Visual Analytics for Evaluating Online Problem-solving Dynamics, p. 6, Fig. 4, panel a

**Drawing source**  [native-polar-reference.js](../_shared/seq-dynamics-radar/native-polar-reference.js) · [SeqDynamicsGlyph.vue](../_shared/seq-dynamics/SeqDynamicsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "series": [
    {
      "label": "方案 A",
      "values": [
        1,
        0.93,
        0.7,
        0.99,
        0.82,
        1
      ]
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs seq-dynamics-radar --example public.png
node evaluation/evaluate.mjs seq-dynamics-radar --reference target.png --index 0
~~~
