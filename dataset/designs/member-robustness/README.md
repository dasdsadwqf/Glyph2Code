# member-robustness

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/member-robustness/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `member-robustness` · **Catalog anchor** `0351b022bc1e-p006-786b1978b3:1`

Visualizing Confidence in Cluster-Based Ensemble Weather Forecast Analyses, p. 6, Fig. 8, panel a

**Drawing source**  [MemberRobustnessGlyph.vue](MemberRobustnessGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs member-robustness --example public.png
node evaluation/evaluate.mjs member-robustness --reference target.png --index 0
~~~
