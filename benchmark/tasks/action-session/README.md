# action-session

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `action-session` · **Anchor** `994d223adf6b-p002-c02cfd62fe:1`

Understanding User Behaviour through Action Sequences: From the Usual to the Unusual, p. 2, Fig. 1, panel 示例会话时间线，固定窗 1

**Drawing source**  [ActionSessionGlyph.vue](../../../dataset/glyphs/action-session/ActionSessionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "kind": "gray"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py action-session --example public.png
python evaluation/evaluate.py action-session --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/action-session.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
