# role-seer-incoming

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `role-seer-incoming` · **Anchor** `8e729ab7cd6a-p009-bc818fc8db:2`

RoleSeer: Understanding Informal Social Role Changes in MMORPGs via Visual Analytics, p. 9, Fig. 6, panel b

**Drawing source**  [RoleSeerGlyph.vue](../../../dataset/glyphs/role-seer/RoleSeerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "metricShades": [
    0.4810810810810811,
    0.14054054054054055,
    0.7243243243243244,
    0.32972972972972975,
    1.0,
    0.8108108108108109
  ],
  "incoming": [
    0.5516562592473145,
    0.3410955201649032,
    0.061659626478202834,
    0.49590029506598243,
    0.20728103680164445,
    0.6526730546077716
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py role-seer-incoming --example public.png
python evaluation/evaluate.py role-seer-incoming --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/role-seer-incoming.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
