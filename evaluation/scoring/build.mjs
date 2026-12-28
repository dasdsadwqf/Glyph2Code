import { existsSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'

const win=process.platform==='win32', x64=process.arch==='x64'
const dir=import.meta.dirname
const sdk=[process.env.NODE_SDK,join(process.env.LOCALAPPDATA||homedir(),'node-gyp','Cache',process.versions.node),
  join(process.env.XDG_CACHE_HOME||join(homedir(),'.cache'),'node-gyp',process.versions.node),
  resolve(dirname(process.execPath),'..'),'/usr','/usr/local'].find(p=>p && existsSync(join(p,'include/node/node_api.h')) &&
    (!win || existsSync(join(p,process.arch,'node.lib'))))
if(!sdk) throw Error('Set NODE_SDK to a Node SDK with include/node/node_api.h and on Windows x64/node.lib')
const temp=mkdtempSync(join(dir,'.build-'))
const run=(cmd,args)=>execFileSync(cmd,args,{cwd:temp,stdio:'inherit'})
const objects=[]
function compile(src,name,flags=[]) {
  const obj=name+(win?'.obj':'.o')
  const inc=join(sdk,'include/node')
  if(win) run('cl',['/nologo','/std:c++17','/EHsc','/fp:precise','/O2','/MD','/I'+inc,'/c',join(dir,src),'/Fo'+obj,...flags])
  else run(process.env.CXX||'c++',['-std=c++17','-O3','-ffp-contract=off','-fPIC','-I'+inc,'-c',join(dir,src),'-o',obj,...flags])
  objects.push(obj)
}
try {
  compile('metric.cpp','metric')
  if(x64) compile('metric.cpp','simd',[win?'/arch:AVX2':'-mavx2','-DUSE_AVX2','-Dmetric=metricAVX','-DneedsFlood=needsFloodAVX'])
  compile('addon.cpp','addon',x64?['-DHAVE_AVX2']:[])
  if(win) run('link',['/nologo','/dll',...objects,join(sdk,process.arch,'node.lib'),'/out:metric.node'])
  else run(process.env.CXX||'c++',['-shared',...objects,'-o','metric.node',...(process.platform==='darwin'?['-undefined','dynamic_lookup']:[])])
  renameSync(join(temp,'metric.node'),join(dir,'metric.node'))
} finally {rmSync(temp,{recursive:true,force:true})}
