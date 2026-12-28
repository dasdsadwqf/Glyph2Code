# roseshapes

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `roseshapes` · **Catalog anchor** `5b85589a09de-p003-a580f76af0:1`

Applying feature integration theory to glyph-based information visualization, p. 3, Fig. 6, panel 第1行第1列

**Drawing source**  [RoseShapeGlyph.vue](../_shared/rose-shape/RoseShapeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "n": 3,
  "d": 1,
  "a": 0.0,
  "radius": 75.22,
  "rotation": 30.0,
  "alpha": 0.337
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs roseshapes --example public.png
node evaluation/evaluate.mjs roseshapes --reference target.png --index 0
~~~
