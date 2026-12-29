# demowiz-progress

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/demowiz-progress/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `demowiz-progress` · **Catalog anchor** `b89a7a6f2941-p005-3f0e7e733f:1`

DemoWiz: re-performing software demonstrations for a live presentation, p. 5, Fig. 5

**Drawing source**  [DemoWizTimingGlyph.vue](../_shared/demo-wiz-timing/DemoWizTimingGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "fraction": 0.15695165585698073
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs demowiz-progress --example public.png
node evaluation/evaluate.mjs demowiz-progress --reference target.png --index 0
~~~
