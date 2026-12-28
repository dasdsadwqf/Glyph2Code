# muscle-classification

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/muscle-classification/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `muscle-classification` · **Catalog anchor** `f5740d4a1fc2-p004-3557cc8d35:1`

Context-aware Volume Modeling of Skeletal Muscles, p. 4, Fig. 3, panel a，固定窗 1

**Drawing source**  [MuscleClassificationGlyph.vue](MuscleClassificationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "label": "triangle"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs muscle-classification --example public.png
node evaluation/evaluate.mjs muscle-classification --reference target.png --index 0
~~~
