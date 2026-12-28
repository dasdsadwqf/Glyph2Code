# fsds-membership

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `fsds-membership` · **Anchor** `3a0260c0e306-p005-bcfa98f566:1`

FS/DS: A Theoretical Framework for the Dual Analysis of Feature Space and Data Space, p. 5, Fig. 4

**Drawing source**  [FsdsMembershipGlyph.vue](../../../dataset/glyphs/fsds-membership/FsdsMembershipGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "memberships": [
    0,
    0,
    1,
    0,
    0,
    0,
    1
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py fsds-membership --example public.png
python evaluation/evaluate.py fsds-membership --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/fsds-membership.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
