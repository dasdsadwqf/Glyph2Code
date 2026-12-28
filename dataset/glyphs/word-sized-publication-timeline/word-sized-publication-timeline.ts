import { barGeometry } from '../_shared/biofabric-bars.ts'

type Pair = readonly [number, number]
type Rectangle = readonly [number, number, number, number]

export interface PublicationTimelineRecord {
  yearDomain: Pair
  samples: readonly { year: number; count: number | null }[]
}

export interface PublicationTimelineLayout {
  frame: Pair
  /** Horizontal coordinates of the first and last bar centers, and vertical domain endpoints. */
  plot: Rectangle
  barWidth: number
  maxCount: number
}

interface PrintContext {
  ruleBands: readonly { top: number; height: number }[]
  periodBands: readonly Rectangle[]
  border: { bounds: Rectangle; width: number }
  period: { center: Pair; radii: Pair }
}

export type WordSizedPublicationTimelineData = {
  record: PublicationTimelineRecord
  layout: PublicationTimelineLayout
} & (
  | { inputKind: 'record' }
  | { inputKind: 'source-example'; sourceKey: string; printContext: PrintContext }
)

function finiteTuple(value: unknown, size: number): value is readonly number[] {
  return Array.isArray(value) && value.length === size && value.every(Number.isFinite)
}

function validBox(box: Rectangle, width: number, height: number) {
  return finiteTuple(box, 4) && box[0] >= 0 && box[1] >= 0 && box[2] > 0 && box[3] > 0 &&
    box[0] + box[2] <= width && box[1] + box[3] <= height
}

export function wordSizedPublicationTimelineGeometry(data: WordSizedPublicationTimelineData) {
  if (!data || (data.inputKind !== 'record' && data.inputKind !== 'source-example')) {
    throw new RangeError('Invalid timeline input kind.')
  }
  const { layout, record } = data
  if (!layout || !finiteTuple(layout.frame, 2) || !finiteTuple(layout.plot, 4)) {
    throw new RangeError('Invalid timeline layout.')
  }
  const { frame: [w,h], plot: [x0,top,x1,baseline], barWidth, maxCount } = layout
  if (!(w > 0 && w <= 4096 && h > 0 && h <= 4096 && Number.isFinite(barWidth) && barWidth > 0 &&
        x0 >= barWidth / 2 && x1 >= x0 && x1 + barWidth / 2 <= w && top >= 0 && baseline > top &&
        baseline <= h && Number.isSafeInteger(maxCount) && maxCount > 0)) {
    throw new RangeError('Invalid timeline scale.')
  }
  if (!record || !finiteTuple(record.yearDomain, 2) || !Array.isArray(record.samples)) {
    throw new RangeError('Expected a year domain and annual count samples.')
  }
  const [firstYear,lastYear] = record.yearDomain
  const span = lastYear - firstYear
  if (!Number.isSafeInteger(firstYear) || !Number.isSafeInteger(lastYear) || span < 0 || span > 500 ||
      (span > 0 && (x1 - x0) / span <= barWidth)) {
    throw new RangeError('Invalid year domain or overlapping layout.')
  }
  const byYear = new Map<number, number | null>()
  for (const sample of record.samples) {
    if (!sample || !Number.isSafeInteger(sample.year) || sample.year < firstYear ||
        sample.year > lastYear || byYear.has(sample.year) || (sample.count !== null &&
        (!Number.isSafeInteger(sample.count) || sample.count < 0 || sample.count > maxCount))) {
      throw new RangeError('Invalid, duplicate, or out-of-domain annual sample.')
    }
    byYear.set(sample.year, sample.count)
  }

  const bars = [], knownZeroYears = [], unknownYears = []
  for (let i = 0; i <= span; i++) {
    const year = firstYear + i
    const count = byYear.get(year) ?? null
    if (count === null) {
      unknownYears.push(year)
    } else if (count === 0) {
      knownZeroYears.push(year)
    } else {
      const x = span === 0 ? (x0 + x1) / 2 : x0 + i * (x1 - x0) / span
      const rect = barGeometry('table', {
        value: count / maxCount * (baseline - top), x: x - barWidth / 2,
        y: baseline, thickness: barWidth, color: '#000000',
      })
      bars.push({ year, count, ...rect })
    }
  }

  const print = data.inputKind === 'source-example' ? data.printContext : null
  if (data.inputKind === 'source-example' && (!data.sourceKey || !print ||
      !Array.isArray(print.ruleBands) || print.ruleBands.length !== 2 ||
      !print.ruleBands.every(band => validBox([0,band.top,w,band.height],w,h)) ||
      !Array.isArray(print.periodBands) || !print.periodBands.every(box => validBox(box,w,h)) ||
      !print.border || !validBox(print.border.bounds,w,h) || !Number.isFinite(print.border.width) ||
      print.border.width <= 0 || print.border.width > 4 ||
      !print.period || !finiteTuple(print.period.center,2) || !finiteTuple(print.period.radii,2) ||
      !validBox([print.period.center[0]-print.period.radii[0],print.period.center[1]-print.period.radii[1],
                 2*print.period.radii[0],2*print.period.radii[1]],w,h))) {
    throw new RangeError('Invalid publication context.')
  }
  return { frame: layout.frame, firstYear, lastYear, bars, knownZeroYears, unknownYears, print }
}
