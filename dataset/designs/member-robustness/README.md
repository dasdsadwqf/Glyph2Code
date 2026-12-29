# member-robustness

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/member-robustness/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `member-robustness` · **Catalog anchor** `0351b022bc1e-p006-786b1978b3:1`

Visualizing Confidence in Cluster-Based Ensemble Weather Forecast Analyses, p. 6, Fig. 8, panel a

**Drawing source**  [MemberRobustnessGlyph.vue](MemberRobustnessGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "member": 50,
  "weights": [
    14.932,
    16.078,
    17.027,
    0,
    51.963
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs member-robustness --example public.png
node evaluation/evaluate.mjs member-robustness --reference target.png --index 0
~~~
