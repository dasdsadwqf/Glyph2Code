# D

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `D` · **Anchor** `4151f1421203-p006-1ff30d0e74:4`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel D

Shared layouts · [C](../C/) · [D](../D/) · [E](../E/) · [Run the SmartAdP example](../../../examples/smartadp/)

**Drawing source**  [SmartAdpGlyph.vue](../../../dataset/glyphs/smartadp/SmartAdpGlyph.vue) · [smartadp.ts](../../../dataset/glyphs/_shared/smartadp.ts)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "weekdayReach": 0.3333333333333333,
  "weekendReach": 0.4,
  "speed": 0.667,
  "relativeCost": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py D --example public.png
python evaluation/evaluate.py D --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/D.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
