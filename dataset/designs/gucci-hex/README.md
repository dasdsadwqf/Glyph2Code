# gucci-hex

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/gucci-hex/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `gucci-hex` · **Catalog anchor** `b58d4498e8ab-p007-e6b2992778:1`

<i>GUCCI</i> - Guided Cardiac Cohort Investigation of Blood Flow Data, p. 7, Fig. 8, panel Old HV · row 1, column 1

**Drawing source**  [GucciPlaneGlyph.vue](GucciPlaneGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.162,
    0.043,
    0.0,
    0.097,
    0.079,
    0.046
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs gucci-hex --example public.png
node evaluation/evaluate.mjs gucci-hex --reference target.png --index 0
~~~
