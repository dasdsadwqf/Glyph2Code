import digitGrid from './pedigree-errors-publication-digits.json' with { type: 'json' }

export const pedigreePublication = 'figure8-native-v1' as const
export const pedigreePublicationFrame = [132, 216] as const
export const pedigreePublicationDigitTransform =
  `translate(${digitGrid.origin.join(' ')}) scale(${digitGrid.pixelSize.join(' ')})`

export const pedigreePublicationDividers = [
  { x: 126, y: 0, width: 2, height: 5, fill: '#c0c0c0' },
  { x: 126, y: 212, width: 2, height: 4, fill: '#c0c0c0' },
  { x: 4, y: 2, width: 124, height: 3, fill: '#d0d0d0' },
  { x: 4, y: 212, width: 124, height: 2, fill: '#d0d0d0' },
] as const

type Digit = keyof typeof digitGrid.digits

export function pedigreePublicationDigits(count: number | null) {
  if (count === null) return null
  const characters = String(count)
  return Array.from(characters, (digit, index) => ({
    offset: (index - (characters.length - 1) / 2) * digitGrid.nativeAdvance,
    pixels: digitGrid.digits[digit as Digit],
  }))
}
