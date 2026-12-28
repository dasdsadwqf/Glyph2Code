# havior-coxcomb

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `havior-coxcomb` · **Anchor** `dedf5b86fff8-p008-404ea097b2:1`

Save It for the “Hot” Day: An LLM-Empowered Visual Analytics System for Heat Risk Management, p. 8, Fig. 5

**Drawing source**  [HaviorCasualtyGlyph.vue](../../../dataset/glyphs/havior-casualty/HaviorCasualtyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    1,
    3,
    4
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py havior-coxcomb --example public.png
python evaluation/evaluate.py havior-coxcomb --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/havior-coxcomb.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
