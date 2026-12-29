# contact-filter

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/contact-filter/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `contact-filter` · **Catalog anchor** `67e8352988e2-p005-a186d9d037:1`

Using Visual Cues of Contact to Improve Interactive Manipulation of Virtual Objects in Industrial Assembly/Maintenance Simulations, p. 5, Fig. 7

**Drawing source**  [ContactCueGlyph.vue](../_shared/contact-cue/ContactCueGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "angle": 180,
  "velocity": [
    1,
    0
  ],
  "filter": true,
  "idleSeconds": 0,
  "previousOpacity": 1
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs contact-filter --example public.png
node evaluation/evaluate.mjs contact-filter --reference target.png --index 0
~~~
