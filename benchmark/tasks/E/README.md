# E

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `E` · **Anchor** `4151f1421203-p006-1ff30d0e74:5`

SmartAdP: Visual Analytics of Large-scale Taxi Trajectories for Selecting Billboard Locations, p. 6, Fig. 3, panel E

Shared layouts · [C](../C/) · [D](../D/) · [E](../E/) · [Run the SmartAdP example](../../../examples/smartadp/)

**Drawing source**  [SmartAdpGlyph.vue](../../../dataset/glyphs/smartadp/SmartAdpGlyph.vue) · [smartadp.ts](../../../dataset/glyphs/_shared/smartadp.ts)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "weekdayReach": 0.3330737578998173,
  "weekendReach": 0.40113188280176865,
  "speed": 0.6837360717275051,
  "relativeCost": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py E --example public.png
python evaluation/evaluate.py E --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/E.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
