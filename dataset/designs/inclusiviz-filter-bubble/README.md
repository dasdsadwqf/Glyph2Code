# inclusiviz-filter-bubble

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/inclusiviz-filter-bubble/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `inclusiviz-filter-bubble` · **Catalog anchor** `f44ed867dd29-p008-9d0a2ceb74:1`

<i>InclusiViz</i> : Visual Analytics of Human Mobility Data for Understanding and Mitigating Urban Segregation, p. 8, Fig. 5, panel a

**Drawing source**  [InclusiVizFilterBubbleGlyph.vue](InclusiVizFilterBubbleGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "populationArea": 1.0,
  "demographicArcDegrees": [
    84.5,
    0,
    0,
    6.7295765254972455
  ],
  "visitArcDegrees": 103.5
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs inclusiviz-filter-bubble --example public.png
node evaluation/evaluate.mjs inclusiviz-filter-bubble --reference target.png --index 0
~~~
