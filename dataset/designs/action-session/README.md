# action-session

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/action-session/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `action-session` · **Catalog anchor** `994d223adf6b-p002-c02cfd62fe:1`

Understanding User Behaviour through Action Sequences: From the Usual to the Unusual, p. 2, Fig. 1, panel 示例会话时间线，固定窗 1

**Drawing source**  [ActionSessionGlyph.vue](ActionSessionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "kind": "gray"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs action-session --example public.png
node evaluation/evaluate.mjs action-session --reference target.png --index 0
~~~
