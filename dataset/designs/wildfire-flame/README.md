# wildfire-flame

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/wildfire-flame/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `wildfire-flame` · **Catalog anchor** `71cb92cf8952-p009-9825a97634:1`

The Language of Infographics: Toward Understanding Conceptual Metaphor Use in Scientific Storytelling, p. 9, Fig. 8, panel b

**Drawing source**  [WildfireFigure8Scoped.vue](WildfireFigure8Scoped.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "count": 140
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs wildfire-flame --example public.png
node evaluation/evaluate.mjs wildfire-flame --reference target.png --index 0
~~~
