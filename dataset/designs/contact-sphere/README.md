# contact-sphere

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/contact-sphere/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `contact-sphere` · **Catalog anchor** `67e8352988e2-p004-50b8d11464:1`

Using Visual Cues of Contact to Improve Interactive Manipulation of Virtual Objects in Industrial Assembly/Maintenance Simulations, p. 4, Fig. 4, panel proximity

**Drawing source**  [ContactCueGlyph.vue](../_shared/contact-cue/ContactCueGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "mode": "proximity",
  "level": 0,
  "force": 0,
  "normalAngle": 90,
  "normalTilt": 14.797779,
  "baseRadius": 30
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs contact-sphere --example public.png
node evaluation/evaluate.mjs contact-sphere --reference target.png --index 0
~~~
