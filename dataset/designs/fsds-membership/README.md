# fsds-membership

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fsds-membership/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `fsds-membership` · **Catalog anchor** `3a0260c0e306-p005-bcfa98f566:1`

FS/DS: A Theoretical Framework for the Dual Analysis of Feature Space and Data Space, p. 5, Fig. 4

**Drawing source**  [FsdsMembershipGlyph.vue](FsdsMembershipGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fsds-membership --example public.png
node evaluation/evaluate.mjs fsds-membership --reference target.png --index 0
~~~
