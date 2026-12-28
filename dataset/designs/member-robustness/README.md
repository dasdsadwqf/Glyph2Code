# member-robustness

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `member-robustness` · **Catalog anchor** `0351b022bc1e-p006-786b1978b3:1`

Visualizing Confidence in Cluster-Based Ensemble Weather Forecast Analyses, p. 6, Fig. 8, panel a

**Drawing source**  [MemberRobustnessGlyph.vue](../../glyphs/member-robustness/MemberRobustnessGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py member-robustness --example public.png
python evaluation/evaluate.py member-robustness --reference target.png --index 0
~~~
