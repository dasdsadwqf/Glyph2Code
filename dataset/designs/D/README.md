# D

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/D/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `D` · **Catalog anchor** `4151f1421203-p006-1ff30d0e74:4`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel D

Shared layouts · [C](../C/) · [D](./) · [E](../E/) · [Run the SmartAdP example](../../../examples/smartadp/)

**Drawing source**  [SmartAdpGlyph.vue](../_shared/smartadp/SmartAdpGlyph.vue) · [smartadp.ts](../_shared/smartadp.ts)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "weekdayReach": 0.3333333333333333,
  "weekendReach": 0.4,
  "speed": 0.667,
  "relativeCost": 1
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs D --example public.png
node evaluation/evaluate.mjs D --reference target.png --index 0
~~~
