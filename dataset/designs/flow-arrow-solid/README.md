# flow-arrow-solid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-arrow-solid/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `flow-arrow-solid` · **Catalog anchor** `c9dc32cfb64b-p002-8b6daa21e9:1`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 2, Fig. 2, panel 左侧方向序列第 1 项

**Drawing source**  [FlowArrowGlyph.vue](../_shared/flow-arrow/FlowArrowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 96.0518,
  "magnitude": 13.6387
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-arrow-solid --example public.png
node evaluation/evaluate.mjs flow-arrow-solid --reference target.png --index 0
~~~
