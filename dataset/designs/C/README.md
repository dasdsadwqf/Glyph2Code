# C

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/C/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `C` · **Catalog anchor** `4151f1421203-p006-1ff30d0e74:3`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel C

Shared layouts · [C](./) · [D](../D/) · [E](../E/) · [Run the SmartAdP example](../../../examples/smartadp/)

**Drawing source**  [SmartAdpGlyph.vue](../_shared/smartadp/SmartAdpGlyph.vue) · [smartadp.ts](../_shared/smartadp.ts)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "weekdayReach": 0.6835,
  "weekendReach": 0.5329,
  "speed": 0.667,
  "relativeCost": 1
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs C --example public.png
node evaluation/evaluate.mjs C --reference target.png --index 0
~~~
