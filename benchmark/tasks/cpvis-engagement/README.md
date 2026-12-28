# cpvis-engagement

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cpvis-engagement` · **Anchor** `640a080aa051-p007-d7590c0398:2`

CPVis: Evidence-based Multimodal Learning Analytics for Evaluation in Collaborative Programming, p. 7, Fig. 4, panel Circular

**Drawing source**  [CPVisEngagementGlyph.vue](../../../dataset/glyphs/cp-vis-engagement/CPVisEngagementGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cpvis-engagement --example public.png
python evaluation/evaluate.py cpvis-engagement --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cpvis-engagement.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
