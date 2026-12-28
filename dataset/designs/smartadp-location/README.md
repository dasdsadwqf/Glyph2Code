# smartadp-location

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/smartadp-location/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `smartadp-location` · **Catalog anchor** `4151f1421203-p006-1ff30d0e74:2`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel B · 所选位置设计示例

**Drawing source**  [SmartAdpLocationSource.vue](SmartAdpLocationSource.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs smartadp-location --example public.png
node evaluation/evaluate.mjs smartadp-location --reference target.png --index 0
~~~
