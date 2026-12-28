# edit-handle

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `edit-handle` · **Catalog anchor** `b732dd9dbce3-p005-7d8eac9ce4:1`

Sketching Uncertainty into Simulations, p. 5, Fig. 6, panel a

**Drawing source**  [EditHandleGlyph.vue](EditHandleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "shift": [
    0,
    0
  ],
  "rateScale": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs edit-handle --example public.png
node evaluation/evaluate.mjs edit-handle --reference target.png --index 0
~~~
