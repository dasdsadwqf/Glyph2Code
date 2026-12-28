# smartadp-location

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `smartadp-location` · **Catalog anchor** `4151f1421203-p006-1ff30d0e74:2`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel B · 所选位置设计示例

**Drawing source**  [SmartAdpLocationSource.vue](../../glyphs/smartadp-location/SmartAdpLocationSource.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py smartadp-location --example public.png
python evaluation/evaluate.py smartadp-location --reference target.png --index 0
~~~
