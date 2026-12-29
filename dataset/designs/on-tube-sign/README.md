# on-tube-sign

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/on-tube-sign/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `on-tube-sign` · **Catalog anchor** `16018ef1fa26-p004-9568c86e11:1`

On-Tube Attribute Visualization for Multivariate Trajectory Data, p. 4, Fig. 3

**Drawing source**  [OnTubeGlyph.vue](../_shared/on-tube/OnTubeGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "value": -1.0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs on-tube-sign --example public.png
node evaluation/evaluate.mjs on-tube-sign --reference target.png --index 0
~~~
