# role-seer-incoming

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/role-seer-incoming/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `role-seer-incoming` · **Catalog anchor** `8e729ab7cd6a-p009-bc818fc8db:2`

RoleSeer: Understanding Informal Social Role Changes in MMORPGs via Visual Analytics, p. 9, Fig. 6, panel b

**Drawing source**  [RoleSeerGlyph.vue](../_shared/role-seer/RoleSeerGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs role-seer-incoming --example public.png
node evaluation/evaluate.mjs role-seer-incoming --reference target.png --index 0
~~~
