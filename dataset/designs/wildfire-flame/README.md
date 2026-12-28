# wildfire-flame

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `wildfire-flame` · **Catalog anchor** `71cb92cf8952-p009-9825a97634:1`

The Language of Infographics: Toward Understanding Conceptual Metaphor Use in Scientific Storytelling, p. 9, Fig. 8, panel b

**Drawing source**  [WildfireFigure8Scoped.vue](../../glyphs/wildfire-flame/WildfireFigure8Scoped.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 140
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py wildfire-flame --example public.png
python evaluation/evaluate.py wildfire-flame --reference target.png --index 0
~~~
