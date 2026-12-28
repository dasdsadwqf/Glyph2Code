# animated-edge

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `animated-edge` · **Anchor** `5c72c97e4dbb-p002-c54e56050d:1`

Animated Edge Textures in Node-Link Diagrams: a Design Space and Initial Evaluation, p. 2, Fig. 1

**Drawing source**  [AnimatedEdgeGlyph.vue](../../../dataset/glyphs/animated-edge/AnimatedEdgeGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py animated-edge --example public.png
python evaluation/evaluate.py animated-edge --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/animated-edge.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
