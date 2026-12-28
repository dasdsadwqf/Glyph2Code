# matching-welfare

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matching-welfare` · **Catalog anchor** `a8292077a65b-p006-70c04a0289:1`

VisMatchmaker: Cooperation of the User and the Computer in Centralized Matching Adjustment, p. 6, Fig. 7

**Drawing source**  [WelfareGlyph.vue](WelfareGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matching-welfare --example public.png
node evaluation/evaluate.mjs matching-welfare --reference target.png --index 0
~~~
