# projective-needle

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/projective-needle/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `projective-needle` · **Catalog anchor** `55b0624ac694-p003-c74095cd4c:1`

Comparison of Projective Augmented Reality Concepts to Support Medical Needle Insertion, p. 3, Fig. 1

**Drawing source**  [ProjectiveNeedleGlyph.vue](ProjectiveNeedleGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "apertureDegrees": 69,
    "bearingDegrees": 318.125,
    "usedDepth": 0,
    "targetDepth": 1
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs projective-needle --example public.png
node evaluation/evaluate.mjs projective-needle --reference target.png --index 0
~~~
