# maguire-process

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maguire-process/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `maguire-process` · **Catalog anchor** `f808b556a873-p005-4e4212dc0c:6`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 5, Fig. 3

**Drawing source**  [MaguireWorkflowGlyph.vue](../_shared/maguire-workflow/MaguireWorkflowGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "preset": "vitro-comparison-population"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maguire-process --example public.png
node evaluation/evaluate.mjs maguire-process --reference target.png --index 0
~~~
