# seq-dynamics-coop

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/seq-dynamics-coop/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `seq-dynamics-coop` · **Catalog anchor** `42e1c9c7ff93-p008-a82067b1db:1`

SeqDynamics: Visual Analytics for Evaluating Online Problem-solving Dynamics, p. 8, Fig. 7

**Drawing source**  [native-polar-reference.js](../_shared/seq-dynamics-radar/native-polar-reference.js) · [SeqDynamicsGlyph.vue](../_shared/seq-dynamics/SeqDynamicsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "series": [
    {
      "label": "学习者 A",
      "values": [
        0.17348314606741572,
        0.5257135632329235,
        0.1020150456743686,
        0.4943820224719101,
        0.41908208742927583,
        0.4834813667541171
      ]
    },
    {
      "label": "学习者 B",
      "values": [
        0.44353932584269656,
        0.5149824572494232,
        0.5043050858172393,
        0.03089887640449438,
        0.502040964693239,
        0.5038404399911496
      ]
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs seq-dynamics-coop --example public.png
node evaluation/evaluate.mjs seq-dynamics-coop --reference target.png --index 0
~~~
