# force-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/force-arrow/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `force-arrow` · **Catalog anchor** `b732dd9dbce3-p005-c4482eb2d3:2`

Sketching Uncertainty into Simulations, p. 5, Fig. 7, panel 局部力场箭图

**Drawing source**  [ForceArrowGlyph.vue](ForceArrowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 56.338,
  "forceLevel": 0.1846
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs force-arrow --example public.png
node evaluation/evaluate.mjs force-arrow --reference target.png --index 0
~~~
