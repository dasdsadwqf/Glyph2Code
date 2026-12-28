# hypermooc-element

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hypermooc-element/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hypermooc-element` · **Catalog anchor** `abd93d21537a-p010-861bf0ee72:5`

HyperMOOC: Augmenting MOOC Videos with Concept-based Embedded Visualizations, p. 10, Fig. 7

**Drawing source**  [HyperMoocElementGlyph.vue](HyperMoocElementGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "kind": "concept"
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hypermooc-element --example public.png
node evaluation/evaluate.mjs hypermooc-element --reference target.png --index 0
~~~
