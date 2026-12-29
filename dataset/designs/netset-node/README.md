# netset-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/netset-node/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `netset-node` · **Catalog anchor** `eb9e549144b2-p002-eff11cedd1:1`

NetSet: A systematic integration of visualization for analyzing set intersections with network, p. 2, Fig. 1

**Drawing source**  [NetSetGlyph.vue](../_shared/net-set/NetSetGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "community": "red",
  "radius": 73.959,
  "selected": false
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs netset-node --example public.png
node evaluation/evaluate.mjs netset-node --reference target.png --index 0
~~~
