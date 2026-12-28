# issue-value

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/issue-value/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `issue-value` · **Catalog anchor** `0e6de90f141e-p002-b91419c511:1`

Visualization Support for Multi-criteria Decision Making in Software Issue Propagation, p. 2, Fig. 3, panel 左侧主卡片

**Drawing source**  [IssueValueGlyph.vue](IssueValueGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "state": "weight",
  "weight": -0.5304937380770871,
  "criterion": "example"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs issue-value --example public.png
node evaluation/evaluate.mjs issue-value --reference target.png --index 0
~~~
