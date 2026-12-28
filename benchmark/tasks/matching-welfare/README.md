# matching-welfare

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matching-welfare` · **Anchor** `a8292077a65b-p006-70c04a0289:1`

VisMatchmaker: Cooperation of the User and the Computer in Centralized Matching Adjustment, p. 6, Fig. 7

**Drawing source**  [WelfareGlyph.vue](../../../dataset/glyphs/welfare/WelfareGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "rootWelfare": 0.85345,
  "groups": [
    [
      0.7507,
      0.8076
    ],
    [
      0.7181,
      0.6458,
      0.8542,
      0.8069
    ]
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matching-welfare --example public.png
python evaluation/evaluate.py matching-welfare --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/matching-welfare.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
