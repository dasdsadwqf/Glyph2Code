# material-pictogram

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/material-pictogram/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `material-pictogram` · **Catalog anchor** `f808b556a873-p004-25f07821d8:39`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 4, Fig. 2

**Drawing source**  [MaterialGranularityGlyph.vue](../_shared/material-granularity/MaterialGranularityGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "level": 4
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs material-pictogram --example public.png
node evaluation/evaluate.mjs material-pictogram --reference target.png --index 0
~~~
