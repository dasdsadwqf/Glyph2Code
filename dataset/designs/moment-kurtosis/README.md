# moment-kurtosis

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/moment-kurtosis/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `moment-kurtosis` · **Catalog anchor** `32e928484015-p004-f2f047574f:4`

Visualizing Summary Statistics and Uncertainty, p. 4, Fig. 5, panel b

**Drawing source**  [MomentKurtosisAnchored.vue](MomentKurtosisAnchored.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs moment-kurtosis --example public.png
node evaluation/evaluate.mjs moment-kurtosis --reference target.png --index 0
~~~
