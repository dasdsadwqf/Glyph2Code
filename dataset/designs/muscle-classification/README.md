# muscle-classification

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/muscle-classification/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `muscle-classification` · **Catalog anchor** `f5740d4a1fc2-p004-3557cc8d35:1`

Context-aware Volume Modeling of Skeletal Muscles, p. 4, Fig. 3, panel a, fixed crop 1

**Drawing source**  [MuscleClassificationGlyph.vue](MuscleClassificationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "label": "triangle"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs muscle-classification --example public.png
node evaluation/evaluate.mjs muscle-classification --reference target.png --index 0
~~~
