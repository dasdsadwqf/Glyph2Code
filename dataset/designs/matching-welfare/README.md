# matching-welfare

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/matching-welfare/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `matching-welfare` · **Catalog anchor** `a8292077a65b-p006-70c04a0289:1`

VisMatchmaker: Cooperation of the User and the Computer in Centralized Matching Adjustment, p. 6, Fig. 7

**Drawing source**  [WelfareGlyph.vue](WelfareGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "rootWelfare": 0.85345,
  "groups": [
    [
      0.7507,
      0.8076
    ],
    [
      0.7181,
      0.6458,
      0.8542,
      0.8069
    ]
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matching-welfare --example public.png
node evaluation/evaluate.mjs matching-welfare --reference target.png --index 0
~~~
