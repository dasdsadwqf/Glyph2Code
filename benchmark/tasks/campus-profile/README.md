# campus-profile

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `campus-profile` · **Anchor** `29d24c737687-p004-e29496cb38:1`

Visual Analytics Methods for Interactively Exploring the Campus Lifestyle, p. 4, Fig. 9

**Drawing source**  [CampusProfileGlyph.vue](../../../dataset/glyphs/campus-profile/CampusProfileGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": {
    "totalConsumption": 0.39611567344535814,
    "consumptionCount": 0.7766882374267533,
    "canteenConsumption": 0.9310629581150074,
    "shoppingConsumption": 0.18330262789413856
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py campus-profile --example public.png
python evaluation/evaluate.py campus-profile --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/campus-profile.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
