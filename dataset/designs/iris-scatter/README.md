# iris-scatter

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `iris-scatter` · **Reference source** `473f8480a4d7-p003-d25fe3ad81:74` · **Catalog anchor** `473f8480a4d7-p003-d25fe3ad81:1`

Interactive visual analysis and exploration of injection systems simulations, p. 3, Fig. 5

**Drawing source**  [IrisScatterGlyph.vue](IrisScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 1,
  "highlighted": true
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs iris-scatter --example public.png
node evaluation/evaluate.mjs iris-scatter --reference target.png --index 0
~~~
