# rulematrix-fidelity

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rulematrix-fidelity/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `rulematrix-fidelity` · **Catalog anchor** `b8202879fc82-p007-5db22b4491:1`

RuleMatrix: Visualizing and Understanding Classifiers with Rules, p. 7, Fig. 5

**Drawing source**  [RuleMatrixFidelityGlyph.vue](RuleMatrixFidelityGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "reading": {
    "kind": "ratio",
    "value": 0.9909893651416102
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rulematrix-fidelity --example public.png
node evaluation/evaluate.mjs rulematrix-fidelity --reference target.png --index 0
~~~
