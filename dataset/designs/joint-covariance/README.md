# joint-covariance

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/joint-covariance/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `joint-covariance` · **Catalog anchor** `32e928484015-p005-184cd1bf22:1`

Visualizing Summary Statistics and Uncertainty, p. 5, Fig. 7

**Drawing source**  [JointMomentGlyph.vue](../_shared/joint-moment/JointMomentGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "covariance": [
    19585.273997399916,
    14858.3267141596,
    14596.399325792925
  ],
  "scale": 1
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs joint-covariance --example public.png
node evaluation/evaluate.mjs joint-covariance --reference target.png --index 0
~~~
