# protego-segments

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/protego-segments/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `protego-segments` · **Catalog anchor** `cfd88a92cfce-p004-53afe8a1d0:1`

ProtEGOnist: Visual Analysis of Interactions in Small World Networks Using Ego-graphs, p. 4, Fig. 2, panel a

**Drawing source**  [ProtegoGlyph.vue](../_shared/protego/ProtegoGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "relativeSize": 1.0,
  "innerDegrees": [
    0.911294,
    0.705817,
    0.76237,
    0.780452,
    0.736075,
    0.665528,
    0.911294
  ],
  "outerDegrees": [
    0.80666,
    0.674774,
    0.689468,
    0.650461,
    0.679647,
    0.637912,
    0.608975,
    0.526577,
    0.420019,
    0.911294
  ],
  "focus": true
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs protego-segments --example public.png
node evaluation/evaluate.mjs protego-segments --reference target.png --index 0
~~~
