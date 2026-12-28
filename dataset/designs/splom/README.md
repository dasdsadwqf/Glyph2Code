# splom

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/splom/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `splom` · **Catalog anchor** `b8312769baca-p002-d9bdef0978:1`

Visualizing Multidimensional Data with Glyph SPLOMs, p. 2, Fig. 2

**Drawing source**  [SplomGlyph.vue](SplomGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "classCode": "YX",
  "strength": 1.0,
  "palette": "legend"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs splom --example public.png
node evaluation/evaluate.mjs splom --reference target.png --index 0
~~~
