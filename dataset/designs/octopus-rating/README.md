# octopus-rating

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `octopus-rating` · **Catalog anchor** `9d64cf5c4dd4-p014-569bcc0467:1`

The Many Tendrils of the Octopus Map, p. 14, Fig. 11

**Drawing source**  [OctopusRatingGlyph.vue](../../glyphs/octopus-rating/OctopusRatingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    5.617323687751025,
    4.933876530365488,
    5.6956687100928685,
    5.437701528966419,
    5.3203728832770905,
    4.082203098547661
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py octopus-rating --example public.png
python evaluation/evaluate.py octopus-rating --reference target.png --index 0
~~~
