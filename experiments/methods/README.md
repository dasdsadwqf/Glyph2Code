# Generation methods

Each adapter builds a prompt from the public contract and parses the visible reply. The [request builder](../generation/requests.mjs) supplies the public PNG and preserves the original JSON numbers. The [driver](../generation/run.mjs) shares drafts, checks previews and resumes paid calls through the same ledger for every method.

| Method and CLI ID | Origin and output | Parent | New calls at most |
| --- | --- | --- | ---: |
| [Direct Vue](direct/index.mjs) `direct` | Glyph2Code baseline. A single JSON field named `component` holds the Vue SFC. | None | 1 |
| [DesignBench](designbench/index.mjs) `db` | Adapts the [screenshot prompt](designbench/prompt.json) to the Vue contract. Extract the last Vue fence, falling back to JavaScript. | None | 1 |
| [NoCodeGPT](nocodegpt/index.mjs) `nocode` | Uses the authors’ Feature prompt and path-to-block matching with a typed Vue stub and the [Portuguese task wrapper](nocodegpt/prompt.json). Only the block paired with `/front-end/src/views/GlyphView.vue` qualifies. | None | 1 |
| [Plan](plan/index.mjs) `plan` | Adapts Plot2Code planning to glyphs. Request a `plan`, then supply it to the Vue implementation step. | None | 2 |
| [Feedback](feedback/index.mjs) `critique` | Adapts MatPlotAgent critique to the public Vue draft. Obtain a `critique`, then supply it and the original source for revision. | Direct | 2 |
| [Repair](repair/index.mjs) `repair` | Adapts [DesignBench repair](repair/prompt.json). Display repairs require a fenced block after `[CODE]`. Compile errors use a separate prompt and a plain fence. | DB | 1 |
| [PiCCL](piccl/index.mjs) `piccl` | A [benchmark prompt](piccl/prompt.json) requests a JavaScript `factory` for the authors’ [native renderer](../../evaluation/rendering/piccl/). | None | 1 |

The linked prompts identify upstream source files and revisions for DesignBench and NoCodeGPT. See [third-party notices](../../NOTICE). Plan and Feedback implement the indicated strategies within this benchmark. They share Direct’s final response format and parser.

The [paper order](../configs/english.json) determines the table axes. The [registry](registry.mjs) preserves the original dispatch order. Selecting a child also selects its parent once per task and model. Running all seven methods takes at most nine calls per pair. Feedback by itself takes up to three calls including Direct. Repair by itself takes up to two including DB.

A preview contains either the checked public draft image (`both`), a compiler message (`compile`) or the code alone (`code`). Only the first call for a dependent method receives the preview image. A missing draft gives `no_draft` without a new call. A pending language or image check requires review. See the [generation protocol](../../PROTOCOL.md#generation-and-resumption).

## Add a method

Follow the [offline example](../../examples/custom-method/). One call to `registerMethod` configures planning, requests, parsing, output files and ledger validation.

| Field | Meaning |
| --- | --- |
| `id` | Unique lowercase ID beginning with a letter. Digits, underscores and hyphens are allowed after that letter. The CLI reserves `all`. |
| `format` | `json` requests the provider’s JSON object format. `text` leaves it unset. |
| `prompt({contract, rules, spec, draft, note})` | Return `{system, text}` and an optional `assistant` string. Include the complete task encoding in `text`. Use `spec` for the public task description and `rules` for the [Vue requirements](vue.json). |
| `parse(text, {mode})` | Return the source string, including its final newline if required, or `undefined` for a format error. The driver applies the historical CRLF conversion when writing the source. |
| `parent` | Optional ID of an already registered, independent, single-stage Vue method. Its source and checked evidence populate `draft`. |
| `parseNote(text)` | Optional first-stage parser. Supplying it adds a stage. Return a string for the next prompt’s `note`, or `undefined` to record `intermediate_format`. |
| `target` | `vue` writes `Submission.vue` by default. `piccl` writes `factory.js`. |

Keep prompts and parsers synchronous and deterministic so a resumed run can verify each request and result. Public generation never needs held-out inputs. Use a fresh run directory when changing a method.
