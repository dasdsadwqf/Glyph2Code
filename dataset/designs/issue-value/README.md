# issue-value

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/issue-value/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `issue-value` · **Catalog anchor** `0e6de90f141e-p002-b91419c511:1`

Visualization Support for Multi-criteria Decision Making in Software Issue Propagation, p. 2, Fig. 3, panel left main card

**Drawing source**  [IssueValueGlyph.vue](IssueValueGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "state": "weight",
  "weight": -0.5304937380770871,
  "criterion": "example"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs issue-value --example public.png
node evaluation/evaluate.mjs issue-value --reference target.png --index 0
~~~
