# smartadp-location

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/smartadp-location/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `smartadp-location` · **Catalog anchor** `4151f1421203-p006-1ff30d0e74:2`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel B · selected location example

**Drawing source**  [SmartAdpLocationSource.vue](SmartAdpLocationSource.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs smartadp-location --example public.png
node evaluation/evaluate.mjs smartadp-location --reference target.png --index 0
~~~
