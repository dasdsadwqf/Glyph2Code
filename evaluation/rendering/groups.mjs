// Group decisions always use the public evidence and this group's own frames.
export function useEdits(mode,frames){
  const ok=frames.filter(frame=>!frame.error)
  if(mode.structural)
    return !mode.plate || (ok.length>=2 && new Set(ok.map(f=>f.sign)).size===1)
  return ok.every(f=>f.edit) && (mode.piccl||ok.some(f=>f.signal))
}
export function renderingMode(task,src,piccl){
  const {name,spec,semantic}=task
  const structural=!!spec && (piccl || (name!=='temporal-cluster' && /\brect\b/i.test(src)))
  const inspectRect=piccl||/<rect|"rect"|'rect'/i.test(src)
  return {name,spec,semantic,structural,inspectRect,piccl,plate:!!spec?.plate}
}
export function canShare(source) {
  // Keep a fresh public probe per group for visibly time-varying submissions.
  return !/\b(?:random|randomUUID|getRandomValues|Date|performance|requestAnimationFrame|setTimeout|setInterval)\b/.test(source)
}
