# maguire-process

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maguire-process/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `maguire-process` · **Catalog anchor** `f808b556a873-p005-4e4212dc0c:6`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 5, Fig. 3

**Drawing source**  [MaguireWorkflowGlyph.vue](../_shared/maguire-workflow/MaguireWorkflowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "preset": "vitro-comparison-population"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maguire-process --example public.png
node evaluation/evaluate.mjs maguire-process --reference target.png --index 0
~~~
