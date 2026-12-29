# hypermooc-element

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hypermooc-element/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `hypermooc-element` · **Catalog anchor** `abd93d21537a-p010-861bf0ee72:5`

HyperMOOC: Augmenting MOOC Videos with Concept-based Embedded Visualizations, p. 10, Fig. 7

**Drawing source**  [HyperMoocElementGlyph.vue](HyperMoocElementGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "kind": "concept"
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hypermooc-element --example public.png
node evaluation/evaluate.mjs hypermooc-element --reference target.png --index 0
~~~
