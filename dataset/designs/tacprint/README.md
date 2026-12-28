# tacprint

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tacprint/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tacprint` · **Catalog anchor** `ef2ef4c8511d-p007-b56870d032:6`

TacPrint: Visualizing the Biomechanical Fingerprint in Table Tennis, p. 7, Fig. 5, panel F

**Drawing source**  [TacPrintFig5fScoped.vue](TacPrintFig5fScoped.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tacprint --example public.png
node evaluation/evaluate.mjs tacprint --reference target.png --index 0
~~~
