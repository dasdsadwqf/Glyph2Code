# spring-functions

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/spring-functions/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `spring-functions` · **Catalog anchor** `1aef892c7da7-p009-afb33759f2:1`

Spring Level Sets: A Deformable Model Representation to Provide Interoperability between Meshes and Level Sets, p. 9, Fig. 11, panel row 1, column 1

**Drawing source**  [SpringFunctionGlyph.vue](SpringFunctionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "threshold": "b",
  "weight": "d"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs spring-functions --example public.png
node evaluation/evaluate.mjs spring-functions --reference target.png --index 0
~~~
