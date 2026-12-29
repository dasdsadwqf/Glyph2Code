# persistent-cluster-radar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/persistent-cluster-radar/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `persistent-cluster-radar` · **Catalog anchor** `d60ce2bd707b-p007-975047225b:1`

Exploring and Comparing Clusterings of Multivariate Data Sets Using Persistent Homology, p. 7, Fig. 4

**Drawing source**  [PersistentRadarGlyph.vue](PersistentRadarGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "axisRadii": [
    0.60131,
    0.41369,
    0.60131,
    0.48405,
    0.39024,
    0.43714,
    0.39024,
    0.48405
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs persistent-cluster-radar --example public.png
node evaluation/evaluate.mjs persistent-cluster-radar --reference target.png --index 0
~~~
