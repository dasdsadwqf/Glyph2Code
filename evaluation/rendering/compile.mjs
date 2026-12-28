import fs from 'node:fs/promises'
import { parse, compileScript, compileTemplate } from '@vue/compiler-sfc'
import ts from 'typescript'

const [mode, input, output] = process.argv.slice(2)

function checkSource(source, filename, native = false) {
  const { descriptor, errors } = parse(source, { filename })
  if (errors.length) throw Error(errors.map(String).join('\n'))
  const { scriptSetup, script, template, styles, customBlocks } = descriptor
  const validScript = native
    ? script && !script.src && !scriptSetup && (!script.lang || script.lang === 'ts')
    : scriptSetup && scriptSetup.lang === 'ts' && !scriptSetup.src && !script
  if (!validScript || !template || template.src || template.lang || styles.length || customBlocks.length) {
    throw Error(native ? 'Expected a native Options API script and plain template'
      : 'Expected a script setup TypeScript block and a plain template only')
  }
  let compiled = compileScript(descriptor, { id: 'submission', inlineTemplate: !native }).content
  if (native) {
    const result = compileTemplate({ source: template.content, filename, id: 'submission' })
    if (result.errors.length) throw Error(result.errors.map(String).join('\n'))
    compiled += '\n' + result.code
  }
  const ast = ts.createSourceFile(filename, compiled, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS)
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) && node.moduleSpecifier) {
      if (!node.moduleSpecifier || !ts.isStringLiteral(node.moduleSpecifier) || node.moduleSpecifier.text !== 'vue') {
        throw Error('Only imports from vue are supported')
      }
    }
    if (ts.isImportEqualsDeclaration(node) || node.kind === ts.SyntaxKind.ImportKeyword) {
      throw Error('Dynamic or CommonJS imports are unsupported')
    }
    ts.forEachChild(node, visit)
  }
  visit(ast)
  const result = ts.transpileModule(compiled, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    reportDiagnostics: true,
  })
  const diagnostics = result.diagnostics.filter(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error)
  if (diagnostics.length) throw Error(diagnostics.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('\n'))
  const mount = native
    ? 'window.GlyphSubmission={props:["record","options"],setup: props=>()=>Vue.h({...exports.default,render:exports.render},props.record)};'
    : 'window.GlyphSubmission=exports.default;'
  return '(function(){const exports={}; const require=(name)=>{if(name==="vue")return Vue;throw Error("Unsupported module");};\n'
    + result.outputText + '\n' + mount + '})()'
}

if (mode !== 'submission' || !output) throw Error('Expected submission input.vue output.js')
await fs.writeFile(output,checkSource(await fs.readFile(input,'utf8'),input))
