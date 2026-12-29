# compass-causal-cell

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/compass-causal-cell/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `compass-causal-cell` · **Catalog anchor** `de8e48b2f2eb-p007-43dbe093e7:1`

Compass: Towards Better Causal Analysis of Urban Time Series, p. 7, Fig. 7, panel a2

**Drawing source**  [ScopedCausalCompass.vue](../_shared/compass-causal-arrow/ScopedCausalCompass.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "outbound": true,
  "inbound": false
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs compass-causal-cell --example public.png
node evaluation/evaluate.mjs compass-causal-cell --reference target.png --index 0
~~~
