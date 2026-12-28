# kindlmann-cylinder

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `kindlmann-cylinder` · **Catalog anchor** `c0e595e30638-p002-637370dc8a:1`

Superquadric tensor glyphs, p. 2, Fig. 3, panel 第 1 行第 1 列

**Drawing source**  [KindlmannGlyph.vue](../_shared/kindlmann/KindlmannGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0.0,
  "planar": 0.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs kindlmann-cylinder --example public.png
node evaluation/evaluate.mjs kindlmann-cylinder --reference target.png --index 0
~~~
