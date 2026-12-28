# maico-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `maico-flower` · **Reference source** `d29387e09875-p011-bbfec6f69a:216` · **Catalog anchor** `d29387e09875-p011-bbfec6f69a:1`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 11, Fig. 11

**Drawing source**  [FlowerGlyph.vue](FlowerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lengths": [
    4.5,
    6.25,
    13.25,
    7.0
  ],
  "model": "green",
  "background": "#fffdf5"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maico-flower --example public.png
node evaluation/evaluate.mjs maico-flower --reference target.png --index 0
~~~
