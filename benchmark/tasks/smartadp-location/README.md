# smartadp-location

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `smartadp-location` · **Anchor** `4151f1421203-p006-1ff30d0e74:2`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel B · 所选位置设计示例

**Drawing source**  [SmartAdpLocationSource.vue](../../../dataset/glyphs/smartadp-location/SmartAdpLocationSource.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "relativeCost": 0.9905740243417246,
  "memberships": [
    "member",
    "member",
    "not-member",
    "highlight",
    "member",
    "not-member"
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py smartadp-location --example public.png
python evaluation/evaluate.py smartadp-location --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/smartadp-location.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
