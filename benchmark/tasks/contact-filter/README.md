# contact-filter

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `contact-filter` · **Anchor** `67e8352988e2-p005-a186d9d037:1`

Using Visual Cues of Contact to Improve Interactive Manipulation of Virtual Objects in Industrial Assembly/Maintenance Simulations, p. 5, Fig. 7

**Drawing source**  [ContactCueGlyph.vue](../../../dataset/glyphs/contact-cue/ContactCueGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "angle": 180,
  "velocity": [
    1,
    0
  ],
  "filter": true,
  "idleSeconds": 0,
  "previousOpacity": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py contact-filter --example public.png
python evaluation/evaluate.py contact-filter --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/contact-filter.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
