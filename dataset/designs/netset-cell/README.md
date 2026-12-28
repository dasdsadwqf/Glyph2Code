# netset-cell

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `netset-cell` · **Catalog anchor** `eb9e549144b2-p002-eff11cedd1:7`

NetSet: A systematic integration of visualization for analyzing set intersections with network, p. 2, Fig. 1

**Drawing source**  [NetSetGlyph.vue](../../glyphs/net-set/NetSetGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "community": "orange",
  "member": false,
  "linkLeft": false,
  "linkRight": false,
  "selectedRow": false
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py netset-cell --example public.png
python evaluation/evaluate.py netset-cell --reference target.png --index 0
~~~
