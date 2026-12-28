# electronic-transition-lod

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/electronic-transition-lod/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `electronic-transition-lod` · **Catalog anchor** `fa407634edd6-p006-250d5ffe4f:1`

Level of Detail Exploration of Electronic Transition Ensembles using Hierarchical Clustering, p. 6, Fig. 3, panel 图 3(a) · Level 1

**Drawing source**  [ElectronicTransitionLodGlyph.vue](ElectronicTransitionLodGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "transferMatrices": null,
    "dominantParticle": "B",
    "dominantHole": "A"
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs electronic-transition-lod --example public.png
node evaluation/evaluate.mjs electronic-transition-lod --reference target.png --index 0
~~~
