// Rebuild the English paper evidence locally. This entry never invokes a model
// or runs a submission. The browser-based replay is a separate, explicit step.
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {parseArgs} from 'node:util'
import {report} from './reproduce.mjs'
import {samplingReport} from './analysis/check_sampling.mjs'
import {checkFigure5} from './analysis/figure5.mjs'
import {manifest,openSources,verifyRun} from './analysis/submissions.mjs'
import {compareFiles,verifyProbes} from './analysis/replay-results.mjs'
import {englishDir,loadArchive,options,writeFiles} from './analysis/archive.mjs'
import {root} from '../evaluation/inputs.mjs'

export async function verifyPaper({archive,output}={}){
  const dest=options(output?['--output',output]:[]).output
  const d=loadArchive(englishDir)
  const inventory=verifyRun(d)
  const probes=verifyProbes(d)
  const files=report(d)
  files['sampling.json']=JSON.stringify(samplingReport(d).details,null,2)
  const checkedFiles=compareFiles(files)
  const local=join(root,'artifacts',manifest.archive.file)
  const pack=archive??(existsSync(local)?local:null)
  const verifiedSources=pack?Object.keys(openSources(readFileSync(pack))).length:null
  const cases=await checkFigure5({archive:d,output:dest})
  const proof={...inventory,draws:d.loss.length,probes,checkedFiles,verifiedSources,cases}
  writeFiles(dest,{...files,'verification.json':JSON.stringify(proof,null,2)+'\n'})
  return proof
}
if(import.meta.main){
  const str={type:'string'}
  const {values}=parseArgs({options:{output:str,archive:str}})
  console.log(JSON.stringify(await verifyPaper(values),null,2))
}
