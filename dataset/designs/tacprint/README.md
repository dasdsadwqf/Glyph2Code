# tacprint

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tacprint` · **Catalog anchor** `ef2ef4c8511d-p007-b56870d032:6`

TacPrint: Visualizing the Biomechanical Fingerprint in Table Tennis, p. 7, Fig. 5, panel F

**Drawing source**  [TacPrintFig5fScoped.vue](TacPrintFig5fScoped.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tacprint --example public.png
node evaluation/evaluate.mjs tacprint --reference target.png --index 0
~~~
