# electronic-transition-lod

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/electronic-transition-lod/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `electronic-transition-lod` · **Catalog anchor** `fa407634edd6-p006-250d5ffe4f:1`

Level of Detail Exploration of Electronic Transition Ensembles using Hierarchical Clustering, p. 6, Fig. 3, panel figure 3(a) · Level 1

**Drawing source**  [ElectronicTransitionLodGlyph.vue](ElectronicTransitionLodGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs electronic-transition-lod --example public.png
node evaluation/evaluate.mjs electronic-transition-lod --reference target.png --index 0
~~~
