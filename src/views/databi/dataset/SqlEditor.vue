<template>
  <div class="sql-editor-wrap" :class="{ 'is-readonly': readonly }">
    <div class="sql-lines" aria-hidden="true">
      <div v-for="n in lineCount" :key="n" class="sql-line-num">{{ n }}</div>
    </div>
    <div class="sql-highlight-layer" aria-hidden="true">
      <pre><code v-html="highlighted"></code></pre>
    </div>
    <textarea
      ref="textareaRef"
      class="sql-textarea"
      :value="modelValue"
      :readonly="readonly"
      placeholder="输入 SELECT 查询语句..."
      spellcheck="false"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      @input="onInput"
      @keydown="onKeydown"
      @scroll="onScroll"
    ></textarea>
  </div>
</template>

<script lang="ts" setup>
defineOptions({ name: 'DatabiSqlEditor' })

const props = defineProps<{
  modelValue: string
  readonly?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const textareaRef = ref<HTMLTextAreaElement>()

const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'FULL', 'CROSS',
  'ON', 'AND', 'OR', 'NOT', 'IN', 'LIKE', 'BETWEEN', 'IS', 'NULL', 'AS',
  'GROUP', 'BY', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'UNION', 'ALL',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE',
  'DROP', 'ALTER', 'INDEX', 'DISTINCT', 'EXISTS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'NULLIF', 'CAST', 'CONVERT',
  'ASC', 'DESC', 'WITH', 'RECURSIVE', 'RETURNING'
]

const keywordRegex = new RegExp(
  `\\b(${SQL_KEYWORDS.join('|')})\\b`,
  'gi'
)

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

const highlighted = computed(() => {
  if (!props.modelValue) return ''
  const escaped = escapeHtml(props.modelValue)
  // highlight strings
  let result = escaped.replace(/'([^']*)'/g, '<span class="sql-string">\'$1\'</span>')
  // highlight numbers
  result = result.replace(/\b(\d+)\b/g, '<span class="sql-number">$1</span>')
  // highlight comments
  result = result.replace(/(--[^\n]*)/g, '<span class="sql-comment">$1</span>')
  // highlight keywords (case-insensitive, replace back with uppercase style)
  result = result.replace(keywordRegex, (match) => {
    return `<span class="sql-keyword">${match.toUpperCase()}</span>`
  })
  // trailing newline so highlight layer stays in sync
  return result + '\n'
})

const lineCount = computed(() => {
  const text = props.modelValue || ''
  return Math.max(text.split('\n').length, 5)
})

function onInput(e: Event) {
  const target = e.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}

function onKeydown(e: KeyboardEvent) {
  if (props.readonly) return
  const textarea = textareaRef.value
  if (!textarea) return

  if (e.key === 'Tab') {
    e.preventDefault()
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const val = textarea.value
    const newVal = val.substring(0, start) + '  ' + val.substring(end)
    emit('update:modelValue', newVal)
    nextTick(() => {
      textarea.selectionStart = textarea.selectionEnd = start + 2
    })
  }
}

function onScroll(e: Event) {
  const textarea = e.target as HTMLTextAreaElement
  const highlight = textarea.parentElement?.querySelector('.sql-highlight-layer') as HTMLElement
  const lines = textarea.parentElement?.querySelector('.sql-lines') as HTMLElement
  if (highlight) {
    highlight.scrollTop = textarea.scrollTop
    highlight.scrollLeft = textarea.scrollLeft
  }
  if (lines) {
    lines.scrollTop = textarea.scrollTop
  }
}
</script>

<style scoped lang="scss">
.sql-editor-wrap {
  position: relative;
  display: flex;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #1e1e2e;
  overflow: hidden;
  min-height: 200px;
  font-family: 'Menlo', 'Monaco', 'Consolas', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;

  &:focus-within {
    border-color: #409eff;
  }

  &.is-readonly {
    background: #16161f;
    opacity: 0.85;
  }
}

.sql-lines {
  flex-shrink: 0;
  width: 40px;
  overflow: hidden;
  background: #151520;
  border-right: 1px solid #2d2d42;
  padding: 8px 0;
  text-align: right;
  color: #555570;
  font-size: 12px;
  line-height: 1.6;
  user-select: none;
}

.sql-line-num {
  padding: 0 6px;
  white-space: nowrap;
}

.sql-highlight-layer {
  position: absolute;
  left: 40px;
  top: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  pointer-events: none;

  pre {
    margin: 0;
    padding: 8px 10px;
    font-family: inherit;
    font-size: inherit;
    line-height: inherit;
    white-space: pre-wrap;
    word-wrap: break-word;
    color: #cdd6f4;

    code {
      font-family: inherit;
    }
  }
}

.sql-textarea {
  position: relative;
  flex: 1;
  padding: 8px 10px;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  color: transparent;
  caret-color: #cdd6f4;
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
  white-space: pre-wrap;
  word-wrap: break-word;
  overflow: auto;
  min-height: 200px;
  tab-size: 2;
  z-index: 1;

  &::placeholder {
    color: #6c7086;
  }

  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: #45475a;
    border-radius: 3px;
  }
}

:deep(.sql-keyword) {
  color: #cba6f7;
  font-weight: bold;
}

:deep(.sql-string) {
  color: #a6e3a1;
}

:deep(.sql-number) {
  color: #fab387;
}

:deep(.sql-comment) {
  color: #6c7086;
  font-style: italic;
}
</style>
