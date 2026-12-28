# go-compass

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `go-compass` · **Catalog anchor** `0113a1a524ce-p005-2ac2014d5f:1`

GO-Compass: Visual Navigation of Multiple Lists of GO terms, p. 5, Fig. 1

**Drawing source**  [GoCompassGlyph.vue](GoCompassGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sizeValue": 0.10236220472440945,
  "presentFraction": 0.7724014336917563,
  "signal": 0.18823529411764706
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs go-compass --example public.png
node evaluation/evaluate.mjs go-compass --reference target.png --index 0
~~~
