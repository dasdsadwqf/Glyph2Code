# smartadp-dashboard

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/smartadp-dashboard/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `smartadp-dashboard` · **Catalog anchor** `4151f1421203-p001-975c881fe7:1`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 1, Fig. 1, panel D · C1 · 方案 #9

**Drawing source**  [SmartAdpDashboardSource.vue](SmartAdpDashboardSource.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs smartadp-dashboard --example public.png
node evaluation/evaluate.mjs smartadp-dashboard --reference target.png --index 0
~~~
