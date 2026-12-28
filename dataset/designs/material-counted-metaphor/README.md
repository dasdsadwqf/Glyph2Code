# material-counted-metaphor

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `material-counted-metaphor` · **Catalog anchor** `f808b556a873-p004-25f07821d8:4`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 4, Fig. 2

**Drawing source**  [MaterialGranularityGlyph.vue](../_shared/material-granularity/MaterialGranularityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "level": 4
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs material-counted-metaphor --example public.png
node evaluation/evaluate.mjs material-counted-metaphor --reference target.png --index 0
~~~
