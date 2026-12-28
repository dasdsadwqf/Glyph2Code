# geo-propagation

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `geo-propagation` · **Reference source** `7975b2e67d3e-p001-dc740f7294:13` · **Catalog anchor** `7975b2e67d3e-p001-dc740f7294:1`

A Comparison of Geographical Propagation Visualizations, p. 1, Fig. 1, panel c

**Drawing source**  [GeoPropagationGlyph.vue](../../glyphs/geo-propagation/GeoPropagationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0,
    2,
    8,
    21,
    30,
    44,
    49,
    52,
    51
  ],
  "selected": 6
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py geo-propagation --example public.png
python evaluation/evaluate.py geo-propagation --reference target.png --index 0
~~~
