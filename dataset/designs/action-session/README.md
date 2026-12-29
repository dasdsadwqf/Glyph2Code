# action-session

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/action-session/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `action-session` · **Catalog anchor** `994d223adf6b-p002-c02cfd62fe:1`

Understanding User Behaviour through Action Sequences: From the Usual to the Unusual, p. 2, Fig. 1, panel example session timeline, fixed crop 1

**Drawing source**  [ActionSessionGlyph.vue](ActionSessionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "kind": "gray"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs action-session --example public.png
node evaluation/evaluate.mjs action-session --reference target.png --index 0
~~~
