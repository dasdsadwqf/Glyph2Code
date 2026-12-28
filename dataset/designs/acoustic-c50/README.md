# acoustic-c50

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/acoustic-c50/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `acoustic-c50` · **Catalog anchor** `e1db29e73470-p005-b2cbe52849:1`

Listener-based Analysis of Surface Importance for Acoustic Metrics, p. 5, Fig. 5, panel 左侧阈值示例

**Drawing source**  [ClarityGlyph.vue](ClarityGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "earlyEnergy": 116.817,
  "lateEnergy": 31.941
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs acoustic-c50 --example public.png
node evaluation/evaluate.mjs acoustic-c50 --reference target.png --index 0
~~~
