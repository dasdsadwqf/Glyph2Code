# Evaluate submissions

Use Node.js 24.14 or later. Run the commands from the repository root. Scoring is local and makes no model calls. Review submitted code before execution and isolate untrusted code from credentials and private files. The browser blocks page requests, but the evaluator does not provide an operating-system sandbox.

## Try a batch

Install the dependencies and the two evaluation packs once. The following example copies the reviewed [SmartAdP component](../examples/smartadp/Complete.vue) to a new directory. It intentionally omits D to demonstrate the missing-submission penalty.

```sh
npm ci
npm run setup -- runtime inputs
node -e "const fs=require('node:fs'); fs.mkdirSync('output/demo-in',{recursive:true}); fs.copyFileSync('examples/smartadp/Complete.vue','output/demo-in/C.vue',fs.constants.COPYFILE_EXCL)"
npm run evaluate -- --submissions output/demo-in --tasks C,D --output output/demo-scores
```

Read `output/demo-scores/tasks/C.json` for 128 losses and zero-based failure indices. The batch score in `output/demo-scores/summary.json` equals `(C.score + 1) / 2`. Select only C and use a new output directory to measure C alone.

## Evaluate your own code

Put one method's submissions in a flat directory. Use the exact, case-sensitive IDs from [tasks.json](../benchmark/tasks.json). You can mix the two formats across tasks.

| File | Contents |
| --- | --- |
| `TASK.vue` | One Vue component with `<script setup lang="ts">`, a plain template, a single SVG root and no external resources. |
| `TASK.js` | A PiCCL function expression taking the library, record and options and returning native PiCCL objects. Omit imports, exports and the trailing semicolon. |

Unknown IDs, duplicate task selections, both formats for the same task, and other directory entries stop the run. Keep metadata, nested directories and symlinks outside this directory. The evaluator validates the entire directory. A subset run lists recognized but excluded IDs in `unselected`.

```sh
npm run evaluate -- --submissions submissions --output output/all
npm run evaluate -- --submissions submissions --tasks C,D --output output/subset
```

Omit `--tasks` for all 571 tasks. Every selected task uses the same 128 ordered draws and [group and failure rules](../PROTOCOL.md#sampling-and-scoring) as single-file scoring. Use `--workers 1` through `--workers 8` to size the browser pool. The default is four. The evaluator processes at most two submissions at a time. For less memory use `--depth 1`, which keeps one active task with up to 512 MiB of reference pixels plus browser and worker memory. Other controls include `--channel chromium`, `--channel msedge`, `--policy static|queue|steal` and `--repeat-public` for stateful submissions.

## Read the reports

The CLI prints an overview and sends progress to stderr. Each `tasks/TASK.json` records the source digest, status, task `score`, ordered `loss` array and `failed` indices. A successful render can have loss 1. Only the explicit failure mask determines completion.

| Status | Meaning | Scoring |
| --- | --- | --- |
| `complete` | All draws rendered | Aggregate all 128 losses. |
| `partial` | Some draws rendered | Assign 1 to every failed draw before aggregation. |
| `no_image` | No draws rendered | All 128 losses and the task score are 1. The reason identifies missing code, recorded generation failure, compilation, factory or rendering errors. |
| `unavailable` | Code exists but local artwork is missing | The score, losses and failure indices are null. |

`summary.json` lists tasks in selection order. Its `score` is the arithmetic mean of all selected task errors, lower is better. `missing` is a subset of `no_image`. A missing submission receives the same penalty even for a task requiring local artwork. If any submitted task is unavailable, `score` is null and `availableScore` covers only the `available` tasks, including penalties. Both means are null if no score is available.

Exit code 0 indicates a completed score report, including any model failures. Exit code 2 indicates a report with unavailable artwork. Supply the [required PDF editions](../PROTOCOL.md#local-artwork) locally and retry the same selection.

```sh
npm run evaluate -- --submissions submissions --output output/all --resume --artwork-dir /path/to/private-copies
```

An invalid PDF digest, reference error, damaged checkpoint or other infrastructure error stops the run with exit code 1. No penalty is assigned for that error.

## Resume an interrupted run

Start with an empty output directory outside the submissions directory and use one writer per output directory. Rerun the original command with `--resume`. The evaluator checks `run.json` against the selected tasks, source contents, contracts, evaluator, pinned data manifests and runtime settings. It verifies each saved task's checksum before reuse, retries unavailable tasks, and requires a consistent browser version across rendered scores. Each task file is replaced atomically after its batch of one or two finishes. An interruption can require repeating that batch. `reused` counts saved tasks kept during this invocation.

Use a fresh output directory after changing submissions, task order, software or settings. Keep fonts and the rendering environment fixed. File digests detect accidental changes but do not authenticate a third party's reports.

## Replay a model and method directory

For an archive organized as `MODEL/METHOD/TASK.vue` or `MODEL/METHOD/TASK.js`, point `--submissions` at one `MODEL/METHOD` directory per run. To distinguish recorded failures from missing files, supply an optional object keyed by task ID through the Node API. Each listed failure must have no source file. Supported values are `format_error`, `no_draft`, `visible_budget` and `intermediate_format`.

```js
import { evaluateBatch } from './evaluation/batch.mjs'

const report = await evaluateBatch({
  submissions: 'archive/MODEL/METHOD',
  output: 'output/MODEL/METHOD',
  tasks: ['C', 'D'],
  failures: { D: 'format_error' },
  resume: true
})
console.log(report.score, report.unavailable)
```

The API returns the full summary. Omit `tasks` to include all tasks. Use `artworkDir` to restore the three restricted references locally. For single-task inspection, the original commands remain available.

```sh
npm run evaluate -- C --vue examples/smartadp/Complete.vue --count 16
npm run evaluate -- C --draws
npm run evaluate -- --help
```
