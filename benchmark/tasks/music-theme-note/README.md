# music-theme-note

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `music-theme-note` · **Anchor** `75c58c7c0f2e-p006-27578a5004:1`

Visualizing the Semantic Structure in Classical Music Works, p. 6, Fig. 9

**Drawing source**  [MusicThemeVerticalReference.ts](../../../dataset/glyphs/music-theme-note/MusicThemeVerticalReference.ts)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py music-theme-note --example public.png
python evaluation/evaluate.py music-theme-note --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/music-theme-note.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
