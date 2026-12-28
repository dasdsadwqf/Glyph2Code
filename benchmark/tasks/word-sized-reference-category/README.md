# word-sized-reference-category

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `word-sized-reference-category` · **Anchor** `87b8bbbd192c-p002-18f6bbf599:1`

Word-Sized Graphics for Scientific Texts, p. 2, Fig. Figure 1a, panel a

**Drawing source**  [WordSizedReferenceCategoryGlyph.vue](../../../dataset/glyphs/word-sized-reference-category/WordSizedReferenceCategoryGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "axis": "overlap",
    "category": "disjoint"
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py word-sized-reference-category --example public.png
python evaluation/evaluate.py word-sized-reference-category --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/word-sized-reference-category.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
