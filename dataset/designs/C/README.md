# C

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `C` · **Catalog anchor** `4151f1421203-p006-1ff30d0e74:3`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel C

Shared layouts · [C](./) · [D](../D/) · [E](../E/) · [Run the SmartAdP example](../../../examples/smartadp/)

**Drawing source**  [SmartAdpGlyph.vue](../_shared/smartadp/SmartAdpGlyph.vue) · [smartadp.ts](../_shared/smartadp.ts)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "weekdayReach": 0.6835,
  "weekendReach": 0.5329,
  "speed": 0.667,
  "relativeCost": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs C --example public.png
node evaluation/evaluate.mjs C --reference target.png --index 0
~~~
