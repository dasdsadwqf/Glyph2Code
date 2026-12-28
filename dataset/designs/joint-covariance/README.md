# joint-covariance

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/joint-covariance/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `joint-covariance` · **Catalog anchor** `32e928484015-p005-184cd1bf22:1`

Visualizing Summary Statistics and Uncertainty, p. 5, Fig. 7

**Drawing source**  [JointMomentGlyph.vue](../_shared/joint-moment/JointMomentGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs joint-covariance --example public.png
node evaluation/evaluate.mjs joint-covariance --reference target.png --index 0
~~~
