# network-pile

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/network-pile/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `network-pile` · **Catalog anchor** `e9cb7b36e28d-p006-1c37cfada9:1`

Towards Efficient Visual Simplification of Computational Graphs in Deep Neural Networks, p. 6, Fig. 8, panel a

**Drawing source**  [NetworkPileGlyph.vue](NetworkPileGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "category": "blue",
  "count": 1,
  "spacing": 4.773787479118942,
  "labelOffset": [
    7.550413885035439,
    -1.331752352692436
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs network-pile --example public.png
node evaluation/evaluate.mjs network-pile --reference target.png --index 0
~~~
