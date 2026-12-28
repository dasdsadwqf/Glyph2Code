# dear-vr

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dear-vr/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dear-vr` · **Reference source** `43f838d0788a-p001-d373b58f04:55` · **Catalog anchor** `43f838d0788a-p001-d373b58f04:37`

Dear Pictograph: Investigating the Role of Personalization and Immersion for Consuming and Enjoying Visualizations, p. 1, Fig. 1

**Drawing source**  [PublishedDearVrGlyph.vue](PublishedDearVrGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mood": "negative"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dear-vr --example public.png
node evaluation/evaluate.mjs dear-vr --reference target.png --index 0
~~~
