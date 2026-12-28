# nameclarifier-indirect

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/nameclarifier-indirect/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `nameclarifier-indirect` · **Catalog anchor** `6e8fb0583243-p006-d570f58e1b:7`

NameClarifier: A Visual Analytics System for Author Name Disambiguation, p. 6, Fig. 6, panel 比较链接中的 IC 圆

**Drawing source**  [ScopedNameClarifier.vue](../_shared/nameclarifier-indirect/ScopedNameClarifier.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "relativeRadius": 1.0031929016113281
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nameclarifier-indirect --example public.png
node evaluation/evaluate.mjs nameclarifier-indirect --reference target.png --index 0
~~~
