# electronic-transition-lod

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `electronic-transition-lod` · **Anchor** `fa407634edd6-p006-250d5ffe4f:1`

Level of Detail Exploration of Electronic Transition Ensembles using Hierarchical Clustering, p. 6, Fig. 3, panel 图 3(a) · Level 1

**Drawing source**  [ElectronicTransitionLodGlyph.vue](../../../dataset/glyphs/electronic-transition-lod/ElectronicTransitionLodGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py electronic-transition-lod --example public.png
python evaluation/evaluate.py electronic-transition-lod --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/electronic-transition-lod.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
