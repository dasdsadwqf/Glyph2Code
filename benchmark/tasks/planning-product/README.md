# planning-product

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `planning-product` · **Anchor** `d416279836da-p006-6720df36dc:1`

PlanningVis: A Visual Analytics Approach to Production Planning in Smart Factories, p. 6, Fig. 3, panel a

**Drawing source**  [PlanningProductGlyph.vue](../../../dataset/glyphs/planning-product/PlanningProductGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "performance": [
    0.6097870072804807,
    0.7003068093692617,
    0.7926072896993305,
    0.8904447718192591
  ],
  "referenceMean": [
    0.47452714457038664,
    0.5008153311306658,
    0.5379323961577787,
    0.5740428973217078
  ],
  "variance": [
    0.5081685308456358,
    0.7001451839853923,
    0.4059765418213643,
    0.82201193523871
  ],
  "difference": [
    -0.7164570723747463,
    0.38349730086686856,
    0.3955504043582652,
    0.3839395933456147
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py planning-product --example public.png
python evaluation/evaluate.py planning-product --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/planning-product.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
