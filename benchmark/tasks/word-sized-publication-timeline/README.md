# word-sized-publication-timeline

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `word-sized-publication-timeline` · **Anchor** `87b8bbbd192c-p002-18f6bbf599:5`

Word-Sized Graphics for Scientific Texts, p. 2, Fig. Figure 1b, panel b

**Drawing source**  [WordSizedPublicationTimelineGlyph.vue](../../../dataset/glyphs/word-sized-publication-timeline/WordSizedPublicationTimelineGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"record":{"yearDomain":[1992,2015],"samples":[{"year":1992,"count":1},{"year":1993,"count":0},{"year":1994,"count":0},{"year":1995,"count":2},{"year":1996,"count":1},{"year":1997,"count":1},{"year":1998,"count":1},{"year":1999,"count":0},{"year":2000,"count":0},{"year":2001,"count":3},{"year":2002,"count":4},{"year":2003,"count":3},{"year":2004,"count":2},{"year":2005,"count":3},{"year":2006,"count":7},{"year":2007,"count":5},{"year":2008,"count":10},{"year":2009,"count":3},{"year":2010,"count":3},{"year":2011,"count":8},{"year":2012,"count":13},{"year":2013,"count":12},{"year":2014,"count":6},{"year":2015,"count":3}]},"context":{}}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py word-sized-publication-timeline --example public.png
python evaluation/evaluate.py word-sized-publication-timeline --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/word-sized-publication-timeline.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
