# qlens-condition

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/qlens-condition/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `qlens-condition` · **Catalog anchor** `901a0b30b898-p006-a1ddabe65d:1`

QLens: Visual Analytics of MUlti-step Problem-solving Behaviors for Improving Question Design, p. 6, Fig. 7, panel a

**Drawing source**  [QLensConditionGlyph.vue](QLensConditionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "widthPx": 102.0,
  "toneFractions": [
    1.0,
    0.0,
    0.0,
    0.0
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs qlens-condition --example public.png
node evaluation/evaluate.mjs qlens-condition --reference target.png --index 0
~~~
