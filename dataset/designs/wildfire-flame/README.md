# wildfire-flame

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/wildfire-flame/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `wildfire-flame` · **Catalog anchor** `71cb92cf8952-p009-9825a97634:1`

The Language of Infographics: Toward Understanding Conceptual Metaphor Use in Scientific Storytelling, p. 9, Fig. 8, panel b

**Drawing source**  [WildfireFigure8Scoped.vue](WildfireFigure8Scoped.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 140
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs wildfire-flame --example public.png
node evaluation/evaluate.mjs wildfire-flame --reference target.png --index 0
~~~
