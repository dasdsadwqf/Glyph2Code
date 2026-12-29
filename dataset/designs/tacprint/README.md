# tacprint

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tacprint/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tacprint` · **Catalog anchor** `ef2ef4c8511d-p007-b56870d032:6`

TacPrint: Visualizing the Biomechanical Fingerprint in Table Tennis, p. 7, Fig. 5, panel F

**Drawing source**  [TacPrintFig5fScoped.vue](TacPrintFig5fScoped.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tacprint --example public.png
node evaluation/evaluate.mjs tacprint --reference target.png --index 0
~~~
