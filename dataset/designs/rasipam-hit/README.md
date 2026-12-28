# rasipam-hit

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rasipam-hit` · **Catalog anchor** `52c22e6bfdcb-p006-874034a7a8:1`

RASIPAM: Interactive Pattern Mining of Multivariate Event Sequences in Racket Sports, p. 6, Fig. 8, panel left

**Drawing source**  [RasipamHitGlyph.vue](RasipamHitGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "sport": "badminton",
    "technique": "Sma",
    "heightLevel": 2,
    "courtCell": {
      "row": 1,
      "column": 1
    },
    "frequencies": {
      "position": "100",
      "technique": "100",
      "secondary": "50-to-99"
    }
  },
  "context": {}
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rasipam-hit --example public.png
node evaluation/evaluate.mjs rasipam-hit --reference target.png --index 0
~~~
