/**
 * 键盘快捷键
 */
import { onMounted, onUnmounted } from 'vue'

export interface KeyboardOptions {
  onUndo?: () => void
  onRedo?: () => void
  onCopy?: () => void
  onCut?: () => void
  onPaste?: () => void
  onDelete?: () => void
  onSelectAll?: () => void
  onSave?: () => void
  onEscape?: () => void
  onArrow?: (dir: 'up' | 'down' | 'left' | 'right', step: number) => void
}

export function useKeyboard(options: KeyboardOptions) {
  function onKeyDown(e: KeyboardEvent) {
    const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)
    const isContentEditable = (e.target as HTMLElement)?.isContentEditable

    // 输入框内不拦截（除了 Escape 和 Ctrl 组合键）
    if ((isInput || isContentEditable) && !e.ctrlKey && !e.metaKey && e.key !== 'Escape') return

    const ctrl = e.ctrlKey || e.metaKey

    if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); options.onUndo?.() }
    else if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); options.onRedo?.() }
    else if (ctrl && e.key === 'c') { e.preventDefault(); options.onCopy?.() }
    else if (ctrl && e.key === 'x') { e.preventDefault(); options.onCut?.() }
    else if (ctrl && e.key === 'v') { e.preventDefault(); options.onPaste?.() }
    else if (ctrl && e.key === 'a') { e.preventDefault(); options.onSelectAll?.() }
    else if (ctrl && e.key === 's') { e.preventDefault(); options.onSave?.() }
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (!isInput && !isContentEditable) { e.preventDefault(); options.onDelete?.() }
    }
    else if (e.key === 'Escape') { options.onEscape?.() }
    else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      if (!isInput) {
        e.preventDefault()
        const step = e.shiftKey ? 10 : 1
        const dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key] as any
        options.onArrow?.(dir, step)
      }
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeyDown))
  onUnmounted(() => window.removeEventListener('keydown', onKeyDown))
}
