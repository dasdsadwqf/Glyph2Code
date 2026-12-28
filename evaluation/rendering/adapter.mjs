// This module transforms the host payload only. The renderer and record values do not change.
export function fromLegacy(payload) {
  const outer=payload.record
  if (!outer || !Object.hasOwn(outer,'record') || Object.hasOwn(outer,'parameters')) throw Error('Invalid legacy record')
  const {record,...context}=outer
  if (Object.hasOwn(context,'options')) {
    context.parameters=context.options
    delete context.options
  }
  return {record,context,options:payload.options}
}
export function toLegacy(props) {
  if (!Object.hasOwn(props,'record') || !props.context || ['options','record'].some(k=>Object.hasOwn(props.context,k))) throw Error('Ambiguous context')
  const outer={record:props.record,...props.context}
  if (Object.hasOwn(outer,'parameters')) {
    outer.options=outer.parameters
    delete outer.parameters
  }
  return {record:outer,options:props.options}
}
