import OrderedStarGlyph from '../glyph-reproduction/OrderedStarGlyph.vue'
import SynthRingGlyph from '../glyph-reproduction/SynthRingGlyph.vue'
import MedChemGlyph from '../glyph-reproduction/MedChemGlyph.vue'
import AgentPieGlyph from '../glyph-reproduction/AgentPieGlyph.vue'
import CapabilityRatingGlyph from '../glyph-reproduction/CapabilityRatingGlyph.vue'
import BinAttributeGlyph from '../glyph-reproduction/BinAttributeGlyph.vue'
import OctopusRatingGlyph from '../glyph-reproduction/OctopusRatingGlyph.vue'
import AffectiveHistoryGlyph from '../glyph-reproduction/AffectiveHistoryGlyph.vue'
import WindGlyph from '../glyph-reproduction/WindGlyph.vue'
import AxiAsterGlyph from '../glyph-reproduction/AxiAsterGlyph.vue'
import ClassProbabilityGlyph from '../glyph-reproduction/ClassProbabilityGlyph.vue'
import CampusProfileGlyph from '../glyph-reproduction/CampusProfileGlyph.vue'
import { synthRingFromSteps } from '../glyph-reproduction/synth-ring'
import { medchemFromRecord } from '../glyph-reproduction/medchem'
import { axiAsterFromRecord } from '../glyph-reproduction/axi-aster'
import { classProbabilityFromRecord } from '../glyph-reproduction/class-probability'
import { campusProfileFromRecord } from '../glyph-reproduction/campus-profile'
import { resolveExtra } from './scale-extra-reference'
import { resolveMode } from './scale-modes-reference'
import { resolveRecord } from './scale-records-reference'
import { resolveChannel } from './scale-channels-reference'
import { resolveOtherMode } from './scale-other-modes-reference'
import { resolveMoreRecord } from './scale-more-records-reference'
import { resolveSimple } from './scale-simple-reference'
import { resolveMarkFamily } from './scale-mark-families-reference'
import { resolveShape } from './scale-shape-reference'
import { resolveGeometryFamily } from './scale-geometry-families-reference'
import { resolveDomainRecord } from './scale-domain-records-reference'
import { resolveMotionRecord } from './scale-motion-records-reference'

function withData(component: unknown, data: unknown) {
  return { component, props: { data } }
}

export function resolve({ design, style, record, options }: {
  design: string
  style: any
  record: any
  options: any
}) {
  const scaledInput = { design, style, record, options }
  const additional = resolveExtra(scaledInput) ?? resolveMode(scaledInput) ?? resolveRecord(scaledInput)
    ?? resolveChannel(scaledInput) ?? resolveOtherMode(scaledInput)
    ?? resolveMoreRecord(scaledInput) ?? resolveSimple(scaledInput) ?? resolveMarkFamily(scaledInput)
    ?? resolveShape(scaledInput) ?? resolveGeometryFamily(scaledInput)
    ?? resolveDomainRecord(scaledInput) ?? resolveMotionRecord(scaledInput)
  if (additional) return additional
  switch (design) {
    case 'ordered-star':
      return { component: OrderedStarGlyph, props: { ...style, ...record } }
    case 'synth-ring':
      return withData(SynthRingGlyph, synthRingFromSteps(style, record, options))
    case 'medchem':
      return withData(MedChemGlyph, medchemFromRecord(style, record, options))
    case 'agent-pie':
      return { component: AgentPieGlyph, props: record }
    case 'capability-rating':
      return withData(CapabilityRatingGlyph, { ...style, ...record })
    case 'attribute-bin':
      return withData(BinAttributeGlyph, {
        ...style, values: record.values, selected: record.selected, label: { range: record.range, decimals: [1, 1] },
      })
    case 'octopus-rating':
      return withData(OctopusRatingGlyph, { ...style, ...record })
    case 'affective-history':
      return withData(AffectiveHistoryGlyph, {
        ...style, channels: style.channels.map((channel: {name: string}) => ({
          ...channel, values: record[channel.name],
        })),
      })
    case 'wind-barb':
      return { component: WindGlyph, props: { kind: 'barb', ...record } }
    case 'axi-aster':
      return withData(AxiAsterGlyph, axiAsterFromRecord(style, record, options))
    case 'class-probability':
      return withData(ClassProbabilityGlyph, classProbabilityFromRecord(style.display, { ...record, scale: options.scale }))
    case 'campus-profile':
      return withData(CampusProfileGlyph, campusProfileFromRecord(style, record))
    default:
      throw new Error('Unknown reference design: ' + design)
  }
}
