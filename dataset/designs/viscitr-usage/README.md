# viscitr-usage

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `viscitr-usage` · **Catalog anchor** `21b0be17ab8e-p008-cd9fd049fb:1`

ViSCitR: Visual Summarization and Comparison of Hotel Reviews, p. 8, Fig. 表 3, panel 兴趣地点

**Drawing source**  [ViSCitRGlyph.vue](../_shared/vi-s-cit-r/ViSCitRGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "participant": "L1",
  "usage": 2
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs viscitr-usage --example public.png
node evaluation/evaluate.mjs viscitr-usage --reference target.png --index 0
~~~
