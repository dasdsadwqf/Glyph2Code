import fs from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parse, compileScript, compileTemplate } from '@vue/compiler-sfc'
import vue from '@vitejs/plugin-vue'
import ts from 'typescript'
import { build, normalizePath } from 'vite'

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

if (mode === 'reference' || mode === 'direct-reference') {
  const root = fileURLToPath(new URL('.', import.meta.url))
  const plugins = [vue()]
  let entry = root + 'benchmark-reference.ts'
  if (mode === 'direct-reference') {
    const components = JSON.parse(await fs.readFile(input, 'utf8'))
    const pairs = Object.entries(components)
    if (!output || !pairs.length || pairs.some(([, file]) => !/^[\w-]+\.vue$/.test(file))) {
      throw Error('Expected a manifest of existing glyph component filenames and an output path')
    }
    entry = 'direct-contract-reference'
    plugins.push({
      name: 'direct-contract-reference',
      resolveId(id) { if (id === entry) return '\0' + entry },
      load(id) {
        if (id !== '\0' + entry) return
        const files = [...new Set(Object.values(components))]
        const imports = files.map((file, i) => {
          const component = normalizePath(fileURLToPath(new URL('../glyph-reproduction/' + file, import.meta.url)))
          return `import C${i} from ${JSON.stringify(component)};`
        })
        const lookup = pairs.map(([name, file]) => `${JSON.stringify(name)}: C${files.indexOf(file)}`).join(',')
        return [...imports, `const components = {${lookup}};`,
          'export function resolve({ design, style, record, options: { recordProp } }) {',
          '  const props = recordProp ? { ...style, [recordProp]: { ...style[recordProp], ...record } } : { ...style, ...record };',
          '  return { component: components[design], props };',
          '}'].join('\n')
      },
    })
  }
  const result = await build({
    configFile: false, root, plugins, publicDir: false,
    build: {
      write: false,
      lib: { entry, name: 'GlyphReference', formats: ['iife'] },
      rollupOptions: { ...(mode === 'direct-reference' && { input: entry }),
        external: ['vue'], output: { globals: { vue: 'Vue' } } },
    },
  })
  const bundle = result[0].output.find(entry => entry.type === 'chunk')
  await fs.writeFile(mode === 'reference' ? input : output, bundle.code)
} else if (['submission', 'native-vue'].includes(mode) && output) {
  const code = checkSource(await fs.readFile(input, 'utf8'), input, mode === 'native-vue')
  await fs.writeFile(output, code)
} else {
  throw Error('Provide reference output.js, or submission input.vue output.js')
}
