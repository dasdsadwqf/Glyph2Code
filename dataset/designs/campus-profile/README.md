# campus-profile

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/campus-profile/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `campus-profile` · **Catalog anchor** `29d24c737687-p004-e29496cb38:1`

Visual Analytics Methods for Interactively Exploring the Campus Lifestyle, p. 4, Fig. 9

**Drawing source**  [CampusProfileGlyph.vue](CampusProfileGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs campus-profile --example public.png
node evaluation/evaluate.mjs campus-profile --reference target.png --index 0
~~~
