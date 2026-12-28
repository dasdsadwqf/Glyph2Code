# role-seer-rings

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `role-seer-rings` · **Anchor** `8e729ab7cd6a-p009-bc818fc8db:3`

RoleSeer: Understanding Informal Social Role Changes in MMORPGs via Visual Analytics, p. 9, Fig. 6, panel c

**Drawing source**  [RoleSeerGlyph.vue](../../../dataset/glyphs/role-seer/RoleSeerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "metrics": [
    0.3216678394736248,
    0.3186894626885446,
    0.06775881211401424,
    0.454207065513782,
    0.31794493431820253,
    0.4311243144389035
  ],
  "outgoingA": 0.10333333333333335,
  "outgoingB": 0.10055555555555556
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py role-seer-rings --example public.png
python evaluation/evaluate.py role-seer-rings --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/role-seer-rings.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
