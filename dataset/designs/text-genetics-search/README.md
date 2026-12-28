# text-genetics-search

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `text-genetics-search` · **Catalog anchor** `ad48e1cd166f-p005-c01f0c8160:1`

Visualizing a Thinker's Life, p. 5, Fig. 3, panel a

**Drawing source**  [TextGeneticsGlyph.vue](../_shared/text-genetics/TextGeneticsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "hits": [
    0.071429
  ],
  "mode": "fade"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs text-genetics-search --example public.png
node evaluation/evaluate.mjs text-genetics-search --reference target.png --index 0
~~~
