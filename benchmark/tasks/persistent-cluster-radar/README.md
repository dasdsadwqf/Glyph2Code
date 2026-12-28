# persistent-cluster-radar

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `persistent-cluster-radar` · **Anchor** `d60ce2bd707b-p007-975047225b:1`

Exploring and Comparing Clusterings of Multivariate Data Sets Using Persistent Homology, p. 7, Fig. 4

**Drawing source**  [PersistentRadarGlyph.vue](../../../dataset/glyphs/persistent-radar/PersistentRadarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py persistent-cluster-radar --example public.png
python evaluation/evaluate.py persistent-cluster-radar --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/persistent-cluster-radar.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
