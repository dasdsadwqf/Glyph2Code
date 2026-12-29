// Coupled calendar and tree construction for the AirLens stage contract.
import { drawFields, compare } from './types.mjs'
import { sum } from './bounds.mjs'

const days = ({ startDate, endDate }) => (Date.parse(endDate) - Date.parse(startDate)) / 86400000 + 1

function treeWithin(nodes, weight) {
  return sum(nodes.map(node => node.weight)) <= weight + 1e-8 &&
    nodes.every(node => treeWithin(node.children ?? [], node.weight))
}

export function validStage(record) {
  const count = days(record)
  if (!(count >= 1) || record.rangeFraction[0] > record.rangeFraction[1]) return false
  for (const group of record.groups) {
    const members = new Set(group.members)
    if (members.size !== group.members.length || Math.max(...members) >= record.grid.length ||
        group.stackWidth * 2 >= group.plotBox[2]) return false
    const sequence = group.mode === 'sequence' || (group.mode === 'auto' && count <= 30 && members.size < 5)
    const prefix = group.treeSource === 'prefix'
    if (sequence || prefix) {
      if (group.sequences.length !== members.size || group.sequences.some(({ city }) => !members.delete(city))) return false
    }
    if (sequence && group.sequences.some(item => item.values.length !== count)) return false
    if (prefix) {
      if (group.sequences.length > group.totalWeight + 1e-8) return false
    } else if ((!sequence && !group.tree.length) || !treeWithin(group.tree, group.totalWeight)) return false
  }
  return true
}

function drawTree(rng, weight, depth) {
  const count = rng.randint(1, Math.min(3, weight))
  const cuts = [0, ...rng.sampleRange(1, weight, count - 1).sort(compare), weight]
  return cuts.slice(1).map((end, i) => {
    const node = { category: rng.randrange(7), weight: end - cuts[i] }
    if (depth && rng.random() < 0.7) node.children = drawTree(rng, node.weight, depth - 1)
    return node
  })
}

export function generateStage(domain, rng, draw) {
  const { groups, ...fields } = domain.fields
  const output = drawFields(fields, draw)
  output.rangeFraction.sort(compare)
  const length = days(output)
  const rules = groups.items.fields
  const boxes = domain.construction.groupBoxes
  output.groups = boxes.slice(0, rng.randint(1, boxes.length)).map(style => {
    const mode = draw(rules.mode)
    const count = rng.randint(1, mode === 'sequence' ? 4 : 12)
    const members = rng.sampleRange(0, output.grid.length, count).sort(compare)
    const prefix = mode === 'sequence' || (mode === 'auto' && length <= 30 && count < 5) || rng.random() < 0.5
    const sequences = prefix ? members.map(city => ({ city, values: Array.from({ length }, () => rng.randrange(7)) })) : []
    return { ...style, mode, treeSource: prefix ? 'prefix' : 'provided', members, totalWeight: count,
      sequences, tree: prefix ? [] : drawTree(rng, count, 4), start: draw(rules.start), end: draw(rules.end) }
  })
  return output
}
