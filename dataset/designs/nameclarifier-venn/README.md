# nameclarifier-venn

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `nameclarifier-venn` · **Catalog anchor** `6e8fb0583243-p006-83ab05d0f1:1`

NameClarifier: A Visual Analytics System for Author Name Disambiguation, p. 6, Fig. 4

**Drawing source**  [NameClarifierGlyph.vue](NameClarifierGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "left": 1.0,
  "right": 0.266663
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nameclarifier-venn --example public.png
node evaluation/evaluate.mjs nameclarifier-venn --reference target.png --index 0
~~~
