# planning-product

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/planning-product/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `planning-product` · **Catalog anchor** `d416279836da-p006-6720df36dc:1`

PlanningVis: A Visual Analytics Approach to Production Planning in Smart Factories, p. 6, Fig. 3, panel a

**Drawing source**  [PlanningProductGlyph.vue](PlanningProductGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs planning-product --example public.png
node evaluation/evaluate.mjs planning-product --reference target.png --index 0
~~~
