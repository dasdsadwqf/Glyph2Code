# spring-functions

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `spring-functions` · **Catalog anchor** `1aef892c7da7-p009-afb33759f2:1`

Spring Level Sets: A Deformable Model Representation to Provide Interoperability between Meshes and Level Sets, p. 9, Fig. 11, panel 第 1 行，第 1 列

**Drawing source**  [SpringFunctionGlyph.vue](../../glyphs/spring-function/SpringFunctionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "threshold": "b",
  "weight": "d"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py spring-functions --example public.png
python evaluation/evaluate.py spring-functions --reference target.png --index 0
~~~
