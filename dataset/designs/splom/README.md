# splom

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/splom/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `splom` · **Catalog anchor** `b8312769baca-p002-d9bdef0978:1`

Visualizing Multidimensional Data with Glyph SPLOMs, p. 2, Fig. 2

**Drawing source**  [SplomGlyph.vue](SplomGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "classCode": "YX",
  "strength": 1.0,
  "palette": "legend"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs splom --example public.png
node evaluation/evaluate.mjs splom --reference target.png --index 0
~~~
