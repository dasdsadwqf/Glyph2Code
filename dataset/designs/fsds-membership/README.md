# fsds-membership

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fsds-membership/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `fsds-membership` · **Catalog anchor** `3a0260c0e306-p005-bcfa98f566:1`

FS/DS: A Theoretical Framework for the Dual Analysis of Feature Space and Data Space, p. 5, Fig. 4

**Drawing source**  [FsdsMembershipGlyph.vue](FsdsMembershipGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fsds-membership --example public.png
node evaluation/evaluate.mjs fsds-membership --reference target.png --index 0
~~~
