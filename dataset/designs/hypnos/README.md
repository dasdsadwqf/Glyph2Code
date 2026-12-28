# hypnos

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hypnos` · **Reference source** `4742efa5c9df-p006-29058fb5a0:3` · **Catalog anchor** `4742efa5c9df-p006-29058fb5a0:1`

HYPNOS: Interactive Data Lineage Tracing for Data Transformation Scripts, p. 6, Fig. 3, panel b

**Drawing source**  [HypnosGlyph.vue](HypnosGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "removedColumn": 1,
  "columnOrder": "abc",
  "rowRetained": [
    true,
    true,
    false
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hypnos --example public.png
node evaluation/evaluate.mjs hypnos --reference target.png --index 0
~~~
