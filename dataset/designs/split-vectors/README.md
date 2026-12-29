# split-vectors

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/split-vectors/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `split-vectors` · **Catalog anchor** `97f4a7996775-p005-44c9b5a8b2:1`

Validation of SplitVectors Encoding for Quantitative Visualization of Large-Magnitude-Range Vector Fields, p. 5, Fig. 3

**Drawing source**  [SplitVectorsGlyph.vue](SplitVectorsGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "coefficient": 1.2,
  "exponent": 9
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs split-vectors --example public.png
node evaluation/evaluate.mjs split-vectors --reference target.png --index 0
~~~
