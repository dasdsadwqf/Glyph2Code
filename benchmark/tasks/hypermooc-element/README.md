# hypermooc-element

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hypermooc-element` · **Anchor** `abd93d21537a-p010-861bf0ee72:5`

HyperMOOC: Augmenting MOOC Videos with Concept-based Embedded Visualizations, p. 10, Fig. 7

**Drawing source**  [HyperMoocElementGlyph.vue](../../../dataset/glyphs/hyper-mooc-element/HyperMoocElementGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "kind": "concept"
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hypermooc-element --example public.png
python evaluation/evaluate.py hypermooc-element --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hypermooc-element.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
