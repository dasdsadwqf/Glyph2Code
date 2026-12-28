# animated-share

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/animated-share/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `animated-share` · **Catalog anchor** `f3871738116d-p007-c97752a1f5:1`

Investigating the Role and Interplay of Narrations and Animations in Data Videos, p. 7, Fig. 2(c)

**Drawing source**  [AnimatedShareFrameGlyph.js](AnimatedShareFrameGlyph.js)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "displayedShare": 0.8541707
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs animated-share --example public.png
node evaluation/evaluate.mjs animated-share --reference target.png --index 0
~~~
