# netset-cell

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/netset-cell/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `netset-cell` · **Catalog anchor** `eb9e549144b2-p002-eff11cedd1:7`

NetSet: A systematic integration of visualization for analyzing set intersections with network, p. 2, Fig. 1

**Drawing source**  [NetSetGlyph.vue](../_shared/net-set/NetSetGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "community": "orange",
  "member": false,
  "linkLeft": false,
  "linkRight": false,
  "selectedRow": false
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs netset-cell --example public.png
node evaluation/evaluate.mjs netset-cell --reference target.png --index 0
~~~
