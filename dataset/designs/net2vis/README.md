# net2vis

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `net2vis` · **Catalog anchor** `447d2ed8ce5c-p001-c377a28b24:1`

Net2Vis – A Visual Grammar for Automatically Generating Publication-Tailored CNN Architecture Visualizations, p. 1, Fig. 1, panel U-Net 变体 · 从左至右第 1 个层／块

**Drawing source**  [Net2VisGlyph.vue](Net2VisGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "channels": 64,
  "spatialResolution": 256
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs net2vis --example public.png
node evaluation/evaluate.mjs net2vis --reference target.png --index 0
~~~
