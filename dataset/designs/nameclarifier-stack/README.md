# nameclarifier-stack

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/nameclarifier-stack/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `nameclarifier-stack` · **Catalog anchor** `6e8fb0583243-p006-ee176b95ff:7`

NameClarifier: A Visual Analytics System for Author Name Disambiguation, p. 6, Fig. 7

**Drawing source**  [ScopedNameClarifier.vue](../_shared/nameclarifier-indirect/ScopedNameClarifier.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sameVenue": false,
  "sharedCoauthors": [
    false,
    false,
    false,
    false
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nameclarifier-stack --example public.png
node evaluation/evaluate.mjs nameclarifier-stack --reference target.png --index 0
~~~
