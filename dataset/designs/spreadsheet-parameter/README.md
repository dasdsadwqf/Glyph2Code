# spreadsheet-parameter

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/spreadsheet-parameter/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `spreadsheet-parameter` · **Catalog anchor** `ffdf27c64fda-p004-41b38cd799:1`

Visualization exploration and encapsulation via a spreadsheet-like interface, p. 4, Fig. 1, panel Color Map

**Drawing source**  [SpreadsheetParameterGlyph.vue](SpreadsheetParameterGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"colors":["#f2e0e4","#e5d9e3","#dcd1e2","#d0c9de","#c6c2da","#bcb8d4","#b1b0d0","#aaa8cb","#9e9fc6","#9496c1","#898aba","#8183b5","#7779b0","#6571aa","#5b6ca8","#4a67a4","#4365a4","#3b64a4","#3663a4","#3062a3","#4677b4","#4896c1","#5ca5ae","#7ebb91","#96c473","#a0c662","#a4c860","#a8ca5e","#afcd5b","#b4cf5d","#bcd259","#c7d751","#d0db4e","#dce047","#ede945","#fcef49","#fbea48","#fae742","#fadb3f","#f7cf37","#f5c332","#f2b42b","#f0ac28","#eea524","#eda022","#ea9720","#e99119","#e78b18","#e58216","#e47a10","#e16812","#e0610f","#df560e","#de5012","#dd4912","#dc4112","#dc3d12","#da3613","#da3414","#db3513","#da3214","#d93014","#d82e14","#d82e13","#d62516","#d61e17","#d41918","#d3121f","#d30d22","#d20c2b","#d10c34","#d00c41","#cf0c46","#ce0c4c","#ce0c51","#ce0d58","#cd0f60","#cb1066","#ca126c","#c71673","#c01e78","#bc2179","#b5297d","#b03182","#a83985","#a43d87","#9e418a","#99478e"]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs spreadsheet-parameter --example public.png
node evaluation/evaluate.mjs spreadsheet-parameter --reference target.png --index 0
~~~
