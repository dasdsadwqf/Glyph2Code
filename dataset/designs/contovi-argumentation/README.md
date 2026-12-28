# contovi-argumentation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/contovi-argumentation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `contovi-argumentation` · **Catalog anchor** `dc223d777efa-p007-1be12e667f:1`

ConToVi: Multi-Party Conversation Exploration using Topic-Space Views, p. 7, Fig. 6

**Drawing source**  [ConToViGlyph.vue](ConToViGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "radius": 55.423455803983,
  "reason": 0.08055555555555556,
  "conclusion": 0.12222222222222222,
  "stances": [
    true,
    false,
    true,
    false,
    false,
    false,
    false,
    false
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs contovi-argumentation --example public.png
node evaluation/evaluate.mjs contovi-argumentation --reference target.png --index 0
~~~
