# octopus-rating

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/octopus-rating/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `octopus-rating` · **Catalog anchor** `9d64cf5c4dd4-p014-569bcc0467:1`

The Many Tendrils of the Octopus Map, p. 14, Fig. 11

**Drawing source**  [OctopusRatingGlyph.vue](OctopusRatingGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs octopus-rating --example public.png
node evaluation/evaluate.mjs octopus-rating --reference target.png --index 0
~~~
