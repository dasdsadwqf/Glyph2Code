# projective-needle

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `projective-needle` · **Catalog anchor** `55b0624ac694-p003-c74095cd4c:1`

Comparison of Projective Augmented Reality Concepts to Support Medical Needle Insertion, p. 3, Fig. 1

**Drawing source**  [ProjectiveNeedleGlyph.vue](../../glyphs/projective-needle/ProjectiveNeedleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py projective-needle --example public.png
python evaluation/evaluate.py projective-needle --reference target.png --index 0
~~~
