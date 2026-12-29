# inclusiviz-filter-bubble

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/inclusiviz-filter-bubble/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `inclusiviz-filter-bubble` · **Catalog anchor** `f44ed867dd29-p008-9d0a2ceb74:1`

<i>InclusiViz</i> : Visual Analytics of Human Mobility Data for Understanding and Mitigating Urban Segregation, p. 8, Fig. 5, panel a

**Drawing source**  [InclusiVizFilterBubbleGlyph.vue](InclusiVizFilterBubbleGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs inclusiviz-filter-bubble --example public.png
node evaluation/evaluate.mjs inclusiviz-filter-bubble --reference target.png --index 0
~~~
