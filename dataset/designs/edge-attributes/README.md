# edge-attributes

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/edge-attributes/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `edge-attributes` · **Catalog anchor** `6f257d797892-p003-b4d502a63e:1`

Representing Uncertainty in Graph Edges: An Evaluation of Paired Visual Variables, p. 3, Fig. 1

**Drawing source**  [EdgeAttributesGlyph.vue](EdgeAttributesGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "certainty": 0,
  "certaintyChannel": "none",
  "strengthChannel": "width",
  "strength": 0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs edge-attributes --example public.png
node evaluation/evaluate.mjs edge-attributes --reference target.png --index 0
~~~
