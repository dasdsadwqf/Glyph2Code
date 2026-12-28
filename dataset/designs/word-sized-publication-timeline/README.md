# word-sized-publication-timeline

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/word-sized-publication-timeline/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `word-sized-publication-timeline` · **Catalog anchor** `87b8bbbd192c-p002-18f6bbf599:5`

Word-Sized Graphics for Scientific Texts, p. 2, Fig. Figure 1b, panel b

**Drawing source**  [WordSizedPublicationTimelineGlyph.vue](WordSizedPublicationTimelineGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"record":{"yearDomain":[1992,2015],"samples":[{"year":1992,"count":1},{"year":1993,"count":0},{"year":1994,"count":0},{"year":1995,"count":2},{"year":1996,"count":1},{"year":1997,"count":1},{"year":1998,"count":1},{"year":1999,"count":0},{"year":2000,"count":0},{"year":2001,"count":3},{"year":2002,"count":4},{"year":2003,"count":3},{"year":2004,"count":2},{"year":2005,"count":3},{"year":2006,"count":7},{"year":2007,"count":5},{"year":2008,"count":10},{"year":2009,"count":3},{"year":2010,"count":3},{"year":2011,"count":8},{"year":2012,"count":13},{"year":2013,"count":12},{"year":2014,"count":6},{"year":2015,"count":3}]},"context":{}}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs word-sized-publication-timeline --example public.png
node evaluation/evaluate.mjs word-sized-publication-timeline --reference target.png --index 0
~~~
