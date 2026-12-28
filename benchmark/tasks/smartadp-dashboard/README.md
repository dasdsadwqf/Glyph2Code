# smartadp-dashboard

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `smartadp-dashboard` · **Anchor** `4151f1421203-p001-975c881fe7:1`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 1, Fig. 1, panel D · C1 · 方案 #9

**Drawing source**  [SmartAdpDashboardSource.vue](../../../dataset/glyphs/smartadp-dashboard/SmartAdpDashboardSource.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "relativeCost": 0.48343866079353076,
  "speed": 0.4881752955922983,
  "weekdayReach": 0.7941896251153003,
  "weekendReach": 0.7396634898517065,
  "poiValues": [
    0.13464691331645903,
    0.1795292177552787,
    0.2479698097805244,
    0.06367243570778958,
    0.10350408982829844,
    0.335491587499863,
    0.39215303573189575,
    0.311085817910873,
    0.058630345813747084
  ],
  "speedSpread": [
    0.6319650054763175,
    0.5466014928095402,
    0.42541661058433294,
    0.363810337449043
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py smartadp-dashboard --example public.png
python evaluation/evaluate.py smartadp-dashboard --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/smartadp-dashboard.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
