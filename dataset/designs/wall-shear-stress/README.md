# wall-shear-stress

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/wall-shear-stress/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `wall-shear-stress` · **Catalog anchor** `7b26a96f2ad8-p005-dc61cdb951:1`

Comparative Blood Flow Visualization for Cerebral Aneurysm Treatment Assessment, p. 5, Fig. 3, panel Zoom 1

**Drawing source**  [WallShearStressGlyph.vue](WallShearStressGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "peak": 1.0,
  "configuration": 3
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs wall-shear-stress --example public.png
node evaluation/evaluate.mjs wall-shear-stress --reference target.png --index 0
~~~
