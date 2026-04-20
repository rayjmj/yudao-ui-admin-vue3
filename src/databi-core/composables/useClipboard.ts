/**
 * 剪贴板 Composable
 */
import { ref } from 'vue'

export function useClipboard<T extends { id: string }>() {
  const clipboard = ref<T | T[] | null>(null)
  const isCut = ref(false)

  function copy(item: T | T[]) {
    clipboard.value = Array.isArray(item)
      ? item.map(i => JSON.parse(JSON.stringify(i)))
      : JSON.parse(JSON.stringify(item))
    isCut.value = false
  }

  function cut(item: T | T[]) {
    copy(item)
    isCut.value = true
  }

  function paste(genId: () => string): T[] {
    if (!clipboard.value) return []
    const items = Array.isArray(clipboard.value) ? clipboard.value : [clipboard.value]
    return items.map(i => ({
      ...JSON.parse(JSON.stringify(i)),
      id: genId()
    }))
  }

  function hasContent() {
    return clipboard.value !== null
  }

  function clear() {
    clipboard.value = null
    isCut.value = false
  }

  return { clipboard, isCut, copy, cut, paste, hasContent, clear }
}
