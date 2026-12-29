import {createHash} from 'node:crypto'

export const sha=b=>createHash('sha256').update(b).digest('hex')

// Python's compact sorted JSON, retaining the original decimal spellings.
// A replacer alone would reorder integer-looking keys.
export function sorted(x) {
  if(x===null||typeof x!=='object'||JSON.isRawJSON(x))return JSON.stringify(x)
  if(Array.isArray(x))return '['+x.map(sorted).join(',')+']'
  return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+sorted(x[k])).join(',')+'}'
}
export const payloadHash=q=>sha(sorted(q))

// This is a CJK contamination screen, not a general language detector.
export function checkEnglish(text) {
  const cp=(digits,base)=>String.fromCodePoint(Math.min(0x10ffff,parseInt(digits,base)))
  const clean=text.replace(/\\u(?:\{([a-fA-F0-9]{1,6})\}|([a-fA-F0-9]{4}))|\\U([a-fA-F0-9]{8})/g,
    (_,a,b,c)=>cp(a||b||c,16)).replace(/&#(?:[xX]([0-9A-Fa-f]+)|([0-9]+));?/g,(_,a,b)=>cp(a||b,a?16:10))
  if(!clean.isWellFormed()||
     /[\u2e80-\u2fdf\u3007\u3100-\u312f\u31a0-\u31bf\u31c0-\u31ef\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u{20000}-\u{323af}\uff0c\u3002\uff01\uff1f\uff1b\uff1a\uff08\uff09\u3010\u3011\u3001\u3008-\u300f]/u.test(clean))
    throw new LanguageHold('language check failed')
}
export class LanguageHold extends Error {}
