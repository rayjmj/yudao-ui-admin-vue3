/** Deep merge locale objects (nested plain objects only). Source overwrites target. */
export function deepMerge<T extends Record<string, unknown>>(
  target: T,
  source: Partial<T> | Record<string, unknown>
): T {
  const out = { ...target } as T
  for (const key of Object.keys(source)) {
    const sv = (source as Record<string, unknown>)[key]
    const tv = (out as Record<string, unknown>)[key]
    if (
      sv !== null &&
      typeof sv === 'object' &&
      !Array.isArray(sv) &&
      tv !== null &&
      typeof tv === 'object' &&
      !Array.isArray(tv)
    ) {
      ;(out as Record<string, unknown>)[key] = deepMerge(
        tv as Record<string, unknown>,
        sv as Record<string, unknown>
      )
    } else if (sv !== undefined) {
      ;(out as Record<string, unknown>)[key] = sv
    }
  }
  return out
}

export function deepCloneLocale<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T
}
