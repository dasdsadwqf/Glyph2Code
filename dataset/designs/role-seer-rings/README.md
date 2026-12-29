# role-seer-rings

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/role-seer-rings/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `role-seer-rings` · **Catalog anchor** `8e729ab7cd6a-p009-bc818fc8db:3`

RoleSeer: Understanding Informal Social Role Changes in MMORPGs via Visual Analytics, p. 9, Fig. 6, panel c

**Drawing source**  [RoleSeerGlyph.vue](../_shared/role-seer/RoleSeerGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs role-seer-rings --example public.png
node evaluation/evaluate.mjs role-seer-rings --reference target.png --index 0
~~~
