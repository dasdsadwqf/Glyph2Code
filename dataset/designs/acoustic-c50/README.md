# acoustic-c50

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/acoustic-c50/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `acoustic-c50` · **Catalog anchor** `e1db29e73470-p005-b2cbe52849:1`

Listener-based Analysis of Surface Importance for Acoustic Metrics, p. 5, Fig. 5, panel left threshold example

**Drawing source**  [ClarityGlyph.vue](ClarityGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "earlyEnergy": 116.817,
  "lateEnergy": 31.941
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs acoustic-c50 --example public.png
node evaluation/evaluate.mjs acoustic-c50 --reference target.png --index 0
~~~
