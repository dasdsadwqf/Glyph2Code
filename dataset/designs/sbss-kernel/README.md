# sbss-kernel

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/sbss-kernel/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `sbss-kernel` · **Catalog anchor** `89e6215af2b0-p008-905b883dd5:2`

Data Type Agnostic Visual Sensitivity Analysis, p. 8, Fig. 10

**Drawing source**  [ScoredSbssKernelGlyph.vue](ScoredSbssKernelGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "printed-minimum-2",
    "innerRadiusKm": 0,
    "outerRadiusKm": 50
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs sbss-kernel --example public.png
node evaluation/evaluate.mjs sbss-kernel --reference target.png --index 0
~~~
