# flow-arrow-outline

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-arrow-outline/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `flow-arrow-outline` · **Catalog anchor** `c9dc32cfb64b-p001-1e38e38aae:16`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 1, Fig. 1, panel 右侧，第 1 幅第 1 行

**Drawing source**  [FlowArrowGlyph.vue](../_shared/flow-arrow/FlowArrowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 91.0715,
  "magnitude": 23.2054
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-arrow-outline --example public.png
node evaluation/evaluate.mjs flow-arrow-outline --reference target.png --index 0
~~~
