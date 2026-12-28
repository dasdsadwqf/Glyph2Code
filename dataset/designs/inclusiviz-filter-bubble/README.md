# inclusiviz-filter-bubble

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `inclusiviz-filter-bubble` · **Catalog anchor** `f44ed867dd29-p008-9d0a2ceb74:1`

<i>InclusiViz</i> : Visual Analytics of Human Mobility Data for Understanding and Mitigating Urban Segregation, p. 8, Fig. 5, panel a

**Drawing source**  [InclusiVizFilterBubbleGlyph.vue](../../glyphs/inclusi-viz-filter-bubble/InclusiVizFilterBubbleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py inclusiviz-filter-bubble --example public.png
python evaluation/evaluate.py inclusiviz-filter-bubble --reference target.png --index 0
~~~
