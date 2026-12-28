# contovi-argumentation

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `contovi-argumentation` · **Anchor** `dc223d777efa-p007-1be12e667f:1`

ConToVi: Multi-Party Conversation Exploration using Topic-Space Views, p. 7, Fig. 6

**Drawing source**  [ConToViGlyph.vue](../../../dataset/glyphs/con-to-vi/ConToViGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "radius": 55.423455803983,
  "reason": 0.08055555555555556,
  "conclusion": 0.12222222222222222,
  "stances": [
    true,
    false,
    true,
    false,
    false,
    false,
    false,
    false
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py contovi-argumentation --example public.png
python evaluation/evaluate.py contovi-argumentation --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/contovi-argumentation.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
