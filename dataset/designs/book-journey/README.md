# book-journey

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `book-journey` · **Catalog anchor** `ad7072910898-p007-a4e4fb2ed4:1`

Visualizing Historical Book Trade Data: An Iterative Design Study with Close Collaboration with Domain Experts, p. 7, Fig. 5, panel 上半部

**Drawing source**  [BookJourneyGlyph.vue](BookJourneyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "stage": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs book-journey --example public.png
node evaluation/evaluate.mjs book-journey --reference target.png --index 0
~~~
