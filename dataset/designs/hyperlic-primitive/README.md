# hyperlic-primitive

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hyperlic-primitive/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `hyperlic-primitive` · **Catalog anchor** `51f5eee24c55-p003-233c592fca:10`

HyperLIC, p. 3, Fig. 1

**Drawing source**  [HyperlicGlyph.vue](HyperlicGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "shortRatio": 0.5449629358130944,
  "angle": -44.85920649179524
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hyperlic-primitive --example public.png
node evaluation/evaluate.mjs hyperlic-primitive --reference target.png --index 0
~~~
