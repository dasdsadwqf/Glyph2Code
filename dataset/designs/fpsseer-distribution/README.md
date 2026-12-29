# fpsseer-distribution

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fpsseer-distribution/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `fpsseer-distribution` · **Catalog anchor** `30dfaaaa15ac-p004-801a13386e:2`

FPSSeer: Visual analysis of game frame rate data, p. 4, Fig. 4

**Drawing source**  [FpsseerDistributionPublicationGlyph.vue](FpsseerDistributionPublicationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "radii": [
    0.827757929027016,
    0.8218587067966602,
    0.4161263575805902,
    0.8400768738555692,
    1.1008246689710888,
    0.6641517505275808,
    0.8344118810876994,
    0.878471805532044
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fpsseer-distribution --example public.png
node evaluation/evaluate.mjs fpsseer-distribution --reference target.png --index 0
~~~
