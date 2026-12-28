# word-sized-reference-category

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/word-sized-reference-category/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `word-sized-reference-category` · **Catalog anchor** `87b8bbbd192c-p002-18f6bbf599:1`

Word-Sized Graphics for Scientific Texts, p. 2, Fig. Figure 1a, panel a

**Drawing source**  [WordSizedReferenceCategoryGlyph.vue](WordSizedReferenceCategoryGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "axis": "overlap",
    "category": "disjoint"
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs word-sized-reference-category --example public.png
node evaluation/evaluate.mjs word-sized-reference-category --reference target.png --index 0
~~~
