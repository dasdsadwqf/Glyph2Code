# netset-node

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `netset-node` · **Catalog anchor** `eb9e549144b2-p002-eff11cedd1:1`

NetSet: A systematic integration of visualization for analyzing set intersections with network, p. 2, Fig. 1

**Drawing source**  [NetSetGlyph.vue](../../glyphs/net-set/NetSetGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "community": "red",
  "radius": 73.959,
  "selected": false
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py netset-node --example public.png
python evaluation/evaluate.py netset-node --reference target.png --index 0
~~~
