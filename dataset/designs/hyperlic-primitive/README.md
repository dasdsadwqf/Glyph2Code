# hyperlic-primitive

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hyperlic-primitive` · **Catalog anchor** `51f5eee24c55-p003-233c592fca:10`

HyperLIC, p. 3, Fig. 1

**Drawing source**  [HyperlicGlyph.vue](HyperlicGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "shortRatio": 0.5449629358130944,
  "angle": -44.85920649179524
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hyperlic-primitive --example public.png
node evaluation/evaluate.mjs hyperlic-primitive --reference target.png --index 0
~~~
