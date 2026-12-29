# nameclarifier-indirect

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/nameclarifier-indirect/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `nameclarifier-indirect` · **Catalog anchor** `6e8fb0583243-p006-d570f58e1b:7`

NameClarifier: A Visual Analytics System for Author Name Disambiguation, p. 6, Fig. 6, panel in comparison link IC circle

**Drawing source**  [ScopedNameClarifier.vue](../_shared/nameclarifier-indirect/ScopedNameClarifier.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "relativeRadius": 1.0031929016113281
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nameclarifier-indirect --example public.png
node evaluation/evaluate.mjs nameclarifier-indirect --reference target.png --index 0
~~~
