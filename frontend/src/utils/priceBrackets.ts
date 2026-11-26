/**
 * @file priceBrackets.ts
 * @description Computes clean, dynamic SAR clickable price brackets from active catalog bounds
 * so mobile and desktop shoppers can filter prices in one tap alongside custom Min/Max inputs.
 */

export interface PriceBracket {
  id: string
  minPrice: number | null
  maxPrice: number | null
  label: {
    ar: string
    en: string
  }
}

const STEP_CANDIDATES: ReadonlyArray<number> = [25, 50, 100, 250, 500, 1000, 2500]

/**
 * Generates 2 to 4 non-overlapping, human-rounded SAR price brackets spanning [minBound, maxBound].
 */
export function buildDynamicPriceBrackets(minBound: number, maxBound: number): PriceBracket[] {
  if (
    !Number.isFinite(minBound) ||
    !Number.isFinite(maxBound) ||
    maxBound <= 0 ||
    maxBound - minBound < 25
  ) {
    return []
  }

  const span = maxBound - minBound
  const targetStep = span / 4
  let step = 2500
  for (const candidate of STEP_CANDIDATES) {
    if (candidate >= targetStep * 0.75) {
      step = candidate
      break
    }
  }

  let firstThreshold = Math.ceil((minBound + 1) / step) * step
  if (firstThreshold - minBound < step * 0.25) {
    firstThreshold += step
  }

  const cuts: number[] = []
  let cursor = firstThreshold
  while (cursor <= maxBound - step * 0.25 && cuts.length < 3) {
    cuts.push(cursor)
    cursor += step
  }

  if (cuts.length === 0) {
    const mid = Math.round((minBound + maxBound) / 2 / 25) * 25
    if (mid > minBound && mid < maxBound) {
      cuts.push(mid)
    } else {
      return []
    }
  }

  const firstCut = cuts[0]
  const lastCut = cuts[cuts.length - 1]
  if (firstCut === undefined || lastCut === undefined) {
    return []
  }

  const brackets: PriceBracket[] = [
    {
      id: `under-${firstCut}`,
      minPrice: null,
      maxPrice: firstCut,
      label: {
        en: `Under ${firstCut} SAR`,
        ar: `أقل من ${firstCut} ر.س`,
      },
    },
  ]

  for (let i = 0; i < cuts.length - 1; i++) {
    const lo = cuts[i]
    const hi = cuts[i + 1]
    if (lo !== undefined && hi !== undefined) {
      brackets.push({
        id: `${lo}-${hi}`,
        minPrice: lo,
        maxPrice: hi,
        label: {
          en: `${lo} – ${hi} SAR`,
          ar: `${lo} – ${hi} ر.س`,
        },
      })
    }
  }

  brackets.push({
    id: `over-${lastCut}`,
    minPrice: lastCut,
    maxPrice: null,
    label: {
      en: `${lastCut}+ SAR`,
      ar: `${lastCut}+ ر.س`,
    },
  })

  return brackets
}
