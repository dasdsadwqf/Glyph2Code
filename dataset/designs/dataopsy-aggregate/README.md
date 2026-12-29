# dataopsy-aggregate

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataopsy-aggregate/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `dataopsy-aggregate` · **Catalog anchor** `e04346eef3b2-p004-82991a6204:1`

Dataopsy: Scalable and Fluid Visual Exploration using Aggregate Query Sculpting, p. 4, Fig. 5

**Drawing source**  [DataopsyGlyph.vue](../_shared/dataopsy/DataopsyGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "count": 250,
  "weights": [
    111.67338647044053,
    117.42894494572107,
    130.8976685838384
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataopsy-aggregate --example public.png
node evaluation/evaluate.mjs dataopsy-aggregate --reference target.png --index 0
~~~
