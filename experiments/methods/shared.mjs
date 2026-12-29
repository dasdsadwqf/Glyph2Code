export function jsonField(text,field,single=true){
  let obj
  try{obj=JSON.parse(text)}catch{return}
  if(Array.isArray(obj)&&obj.length===1)obj=obj[0]
  if(typeof obj?.[field]==='string'&&(!single||Object.keys(obj).length===1)&&obj[field].trim())
    return obj[field]
}

export function analysis(rules, spec, guide) {
  return {
    system:'Analyze the following implementation task. Do not output a component at this stage.\n'+rules+'\n'+guide,
    text:guide+'\n'+spec
  }
}
