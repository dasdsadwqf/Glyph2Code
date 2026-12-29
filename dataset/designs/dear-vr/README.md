# dear-vr

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dear-vr/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `dear-vr` · **Reference source** `43f838d0788a-p001-d373b58f04:55` · **Catalog anchor** `43f838d0788a-p001-d373b58f04:37`

Dear Pictograph: Investigating the Role of Personalization and Immersion for Consuming and Enjoying Visualizations, p. 1, Fig. 1

**Drawing source**  [PublishedDearVrGlyph.vue](PublishedDearVrGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "mood": "negative"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dear-vr --example public.png
node evaluation/evaluate.mjs dear-vr --reference target.png --index 0
~~~
