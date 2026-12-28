# music-theme-note

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/music-theme-note/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `music-theme-note` · **Catalog anchor** `75c58c7c0f2e-p006-27578a5004:1`

Visualizing the Semantic Structure in Classical Music Works, p. 6, Fig. 9

**Drawing source**  [MusicThemeVerticalReference.ts](MusicThemeVerticalReference.ts)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "theme": 1,
  "form": "round",
  "augmentation": 1,
  "duration": 1,
  "inverted": false,
  "decoration": "none"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs music-theme-note --example public.png
node evaluation/evaluate.mjs music-theme-note --reference target.png --index 0
~~~
