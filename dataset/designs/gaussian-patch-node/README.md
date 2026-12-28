# gaussian-patch-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/gaussian-patch-node/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `gaussian-patch-node` · **Catalog anchor** `2c941e029e7b-p007-3d7c3c5201:1`

Critical Points of Gaussian-Distributed Scalar Fields on Simplicial Grids, p. 7, Fig. 5, panel b

**Drawing source**  [GaussianPatchNodeGlyph.vue](GaussianPatchNodeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "brightSectorShare": 0.39261026152646394
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs gaussian-patch-node --example public.png
node evaluation/evaluate.mjs gaussian-patch-node --reference target.png --index 0
~~~
