# splom

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `splom` · **Catalog anchor** `b8312769baca-p002-d9bdef0978:1`

Visualizing Multidimensional Data with Glyph SPLOMs, p. 2, Fig. 2

**Drawing source**  [SplomGlyph.vue](SplomGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "classCode": "YX",
  "strength": 1.0,
  "palette": "legend"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs splom --example public.png
node evaluation/evaluate.mjs splom --reference target.png --index 0
~~~
