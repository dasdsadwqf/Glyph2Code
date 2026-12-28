# animated-edge

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `animated-edge` · **Catalog anchor** `5c72c97e4dbb-p002-c54e56050d:1`

Animated Edge Textures in Node-Link Diagrams: a Design Space and Initial Evaluation, p. 2, Fig. 1

**Drawing source**  [AnimatedEdgeGlyph.vue](AnimatedEdgeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "pattern": [
    {
      "at": 0.8499981971,
      "length": 14.5656
    }
  ],
  "frequency": 0.9312501108,
  "speed": 0.25,
  "time": 0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs animated-edge --example public.png
node evaluation/evaluate.mjs animated-edge --reference target.png --index 0
~~~
