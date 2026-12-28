# glyphboard-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `glyphboard-flower` · **Catalog anchor** `31a51f3fa56f-p002-bee001784c:1`

Glyphboard: Visual Exploration of High-Dimensional Data Combining Glyphs with Dimensionality Reduction, p. 2, Fig. 2

**Drawing source**  [ScopedGlyphboard.vue](../_shared/glyphboard-flower/ScopedGlyphboard.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    null,
    0.7630271854643553,
    0.7877203137327053,
    0.9935234613800094,
    0
  ],
  "palette": "red"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs glyphboard-flower --example public.png
node evaluation/evaluate.mjs glyphboard-flower --reference target.png --index 0
~~~
