# cpvis-engagement

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/cpvis-engagement/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `cpvis-engagement` · **Catalog anchor** `640a080aa051-p007-d7590c0398:2`

CPVis: Evidence-based Multimodal Learning Analytics for Evaluation in Collaborative Programming, p. 7, Fig. 4, panel Circular

**Drawing source**  [CPVisEngagementGlyph.vue](CPVisEngagementGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "radiusPx": [
    113.5010642667724,
    152.10434586878344,
    105.70783577918621,
    144.95876990538585,
    87.10024403994342
  ],
  "arcTone": [
    "#fce0a1",
    "#fbd378",
    "#fac958",
    "#fef3db",
    "#fdeecd"
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs cpvis-engagement --example public.png
node evaluation/evaluate.mjs cpvis-engagement --reference target.png --index 0
~~~
