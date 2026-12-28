# cpvis-engagement

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cpvis-engagement` · **Catalog anchor** `640a080aa051-p007-d7590c0398:2`

CPVis: Evidence-based Multimodal Learning Analytics for Evaluation in Collaborative Programming, p. 7, Fig. 4, panel Circular

**Drawing source**  [CPVisEngagementGlyph.vue](../../glyphs/cp-vis-engagement/CPVisEngagementGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cpvis-engagement --example public.png
python evaluation/evaluate.py cpvis-engagement --reference target.png --index 0
~~~
