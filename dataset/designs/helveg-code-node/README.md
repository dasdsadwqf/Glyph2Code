# helveg-code-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/helveg-code-node/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `helveg-code-node` · **Catalog anchor** `c0481de4a2df-p006-6b0fced197:2`

Helveg: Diagrams for Software Documentation, p. 6, Fig. 3, panel B

**Drawing source**  [HelvegCodeNodeGlyph.vue](HelvegCodeNodeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "staticClass": true,
  "staticMemberCount": 10,
  "collapsed": true,
  "descendantSeverity": "warning"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs helveg-code-node --example public.png
node evaluation/evaluate.mjs helveg-code-node --reference target.png --index 0
~~~
