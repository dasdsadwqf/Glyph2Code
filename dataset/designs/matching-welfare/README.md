# matching-welfare

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/matching-welfare/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `matching-welfare` · **Catalog anchor** `a8292077a65b-p006-70c04a0289:1`

VisMatchmaker: Cooperation of the User and the Computer in Centralized Matching Adjustment, p. 6, Fig. 7

**Drawing source**  [WelfareGlyph.vue](WelfareGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matching-welfare --example public.png
node evaluation/evaluate.mjs matching-welfare --reference target.png --index 0
~~~
