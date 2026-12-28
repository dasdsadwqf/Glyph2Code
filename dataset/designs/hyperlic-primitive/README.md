# hyperlic-primitive

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hyperlic-primitive/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hyperlic-primitive` · **Catalog anchor** `51f5eee24c55-p003-233c592fca:10`

HyperLIC, p. 3, Fig. 1

**Drawing source**  [HyperlicGlyph.vue](HyperlicGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "shortRatio": 0.5449629358130944,
  "angle": -44.85920649179524
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hyperlic-primitive --example public.png
node evaluation/evaluate.mjs hyperlic-primitive --reference target.png --index 0
~~~
