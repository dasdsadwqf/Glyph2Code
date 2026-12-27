import { musicThemeGeometry, type MusicThemeData } from '../../../tools/glyph-review/glyph-reproduction/music-theme.ts'

type MusicThemeRecord = Omit<MusicThemeData, 'decoration'> & {
  decoration: MusicThemeData['decoration'] | 'transposed'
}
type ReferencePayload = {design: string; style: {data: MusicThemeRecord}; record: Partial<MusicThemeRecord>}
type Attribute = string | number | boolean | undefined
declare const Vue: {
  h(name: string, attrs: Record<string, Attribute>, children?: unknown[]): unknown
  defineComponent(definition: unknown): unknown
}
declare let GlyphReference: {resolve(input: ReferencePayload): unknown}

const glyph = Vue.defineComponent({
  name:'MusicThemeVerticalReference',
  props:['data'],
  setup(props:{data:MusicThemeRecord}) {
    return () => {
      const data=props.data
      const h=Vue.h
      const decoration=data.decoration==='transposed' ? 'none' : data.decoration
      const g=musicThemeGeometry({...data,decoration,inverted:false},true)
      const [x,top,w,height]=g.viewport
      const axis=data.center[1]
      const reflectedTop=Math.min(0,2*axis-top-height)
      const reflectedBottom=Math.max(data.frame[1],2*axis-top)
      const transposed=data.decoration==='transposed'
      const shift=g.transform+(data.inverted?' scale(1 -1)':'')
      const marks=[
        data.form==='round'
          ? h('ellipse',{'data-head':true,rx:g.head.rx,ry:g.head.ry,transform:`rotate(${g.head.rotation})`})
          : h('path',{'data-head':true,d:g.head.path}),
        h('path',{'data-stem':true,d:g.stem,stroke:data.color,'stroke-width':5.007,'stroke-linecap':'round',fill:'none'}),
        ...g.flags.map(d=>h('path',{'data-flag':true,d,stroke:data.color,'stroke-width':5.244,'stroke-linecap':'round',fill:'none'})),
        ...g.decoration.map(d=>h('path',{'data-decoration':true,d,fill:decoration==='different-key'?'#99969f':'none',
          stroke:decoration==='echo'?'#aaa7b0':'none','stroke-width':4,'stroke-linecap':'round'})),
        ...(transposed ? [h('path',{'data-decoration':true,d:'M -13 -48 L -20 -39 H -16 V -25 H -20 L -13 -16 L -6 -25 H -10 V -39 H -6 Z',fill:'#a6a0aa'})] : []),
      ]
      const left=transposed ? Math.min(x,data.center[0]-22*data.scale) : x
      const minY=data.inverted ? reflectedTop : top
      const maxY=data.inverted && transposed ? Math.max(reflectedBottom,axis+50*data.scale) :
        data.inverted ? reflectedBottom : top+height
      return h('svg',{viewBox:[left,minY,x+w-left,maxY-minY].join(' '),role:'img','aria-label':'Classical music theme'},[
        h('g',{transform:shift,fill:data.color,'data-body':true},marks),
      ])
    }
  },
})

const resolve=GlyphReference.resolve
GlyphReference={...GlyphReference,resolve(payload:ReferencePayload) {
  if (payload.design!=='music-theme-note') return resolve(payload)
  return {component:glyph,props:{data:{...payload.style.data,...payload.record}}}
}}
