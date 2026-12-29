import direct from './direct/index.mjs'
import designbench from './designbench/index.mjs'
import nocodegpt from './nocodegpt/index.mjs'
import piccl from './piccl/index.mjs'
import plan from './plan/index.mjs'
import feedback from './feedback/index.mjs'
import repair from './repair/index.mjs'

const registry = new Map()
export const methodIds = () => [...registry.keys()]

export function methodFor(id) {
  const method = registry.get(id)
  if (!method) throw Error('Unknown method')
  return method
}

export function registerMethod(definition) {
  const {id, format, prompt, parse, parseNote, parent, target='vue'} = definition
  if (typeof id !== 'string' || !/^[a-z][a-z0-9_-]*$/.test(id) || id === 'all')
    throw Error('Invalid method ID')
  if (registry.has(id)) throw Error('Duplicate method ID')
  if (!['json','text'].includes(format) || !['vue','piccl'].includes(target) ||
      typeof prompt !== 'function' || typeof parse !== 'function' ||
      (parseNote !== undefined && typeof parseNote !== 'function'))
    throw Error('Invalid method definition')
  if (parent !== undefined) {
    // A draft must already have been registered and have one Vue receipt.
    const draft = methodFor(parent)
    if (draft.parent || draft.parseNote || draft.target !== 'vue')
      throw Error('Expected an independent single-stage Vue draft')
  }
  registry.set(id, Object.freeze({id, format, prompt, parse, parseNote, parent, target}))
}

// Preserve dispatch order and the meaning of --method all. Preloaded extensions
// must be selected by ID and never change the historical paper configuration.
for (const definition of [direct,designbench,nocodegpt,piccl,plan,feedback,repair])
  registerMethod(definition)
export const methods = Object.freeze(methodIds())
export const parents = Object.freeze(Object.fromEntries(
  methods.filter(id => methodFor(id).parent).map(id => [id,methodFor(id).parent])
))
