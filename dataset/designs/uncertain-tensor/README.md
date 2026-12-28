# uncertain-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/uncertain-tensor/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `uncertain-tensor` · **Catalog anchor** `390e08a0905a-p007-61a75dbfa6:1`

Towards Glyphs for Uncertain Symmetric Second-Order Tensors, p. 7, Fig. 6

**Drawing source**  [UncertainTensorGlyph.vue](UncertainTensorGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axes": [
    1,
    0.8,
    0.5
  ],
  "zVariance": 0.2
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs uncertain-tensor --example public.png
node evaluation/evaluate.mjs uncertain-tensor --reference target.png --index 0
~~~
