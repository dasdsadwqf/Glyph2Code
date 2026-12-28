# rulematrix-fidelity

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rulematrix-fidelity/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rulematrix-fidelity` · **Catalog anchor** `b8202879fc82-p007-5db22b4491:1`

RuleMatrix: Visualizing and Understanding Classifiers with Rules, p. 7, Fig. 5

**Drawing source**  [RuleMatrixFidelityGlyph.vue](RuleMatrixFidelityGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "reading": {
    "kind": "ratio",
    "value": 0.9909893651416102
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rulematrix-fidelity --example public.png
node evaluation/evaluate.mjs rulematrix-fidelity --reference target.png --index 0
~~~
