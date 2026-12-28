# spring-functions

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/spring-functions/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `spring-functions` · **Catalog anchor** `1aef892c7da7-p009-afb33759f2:1`

Spring Level Sets: A Deformable Model Representation to Provide Interoperability between Meshes and Level Sets, p. 9, Fig. 11, panel 第 1 行，第 1 列

**Drawing source**  [SpringFunctionGlyph.vue](SpringFunctionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "threshold": "b",
  "weight": "d"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs spring-functions --example public.png
node evaluation/evaluate.mjs spring-functions --reference target.png --index 0
~~~
