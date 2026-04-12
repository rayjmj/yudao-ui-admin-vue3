import { i18n } from '@/plugins/vueI18n'

type I18nGlobalTranslation = {
  (key: string): string
  (key: string, locale: string): string
  (key: string, locale: string, list: unknown[]): string
  (key: string, locale: string, named: Record<string, unknown>): string
  (key: string, list: unknown[]): string
  (key: string, named: Record<string, unknown>): string
}

type I18nTranslationRestParameters = [string, any]

const getKey = (namespace: string | undefined, key: string) => {
  if (!namespace) {
    return key
  }
  if (key.startsWith(namespace)) {
    return key
  }
  return `${namespace}.${key}`
}

export const useI18n = (
  namespace?: string
): {
  t: I18nGlobalTranslation
} => {
  /**
   * 必须在每次 t() 调用时读取 i18n.global.t，不能：
   * 1) 在 i18n 未就绪时永久返回「只回 key」的 normalFn（后续 i18n 就绪也不会更新）
   * 2) 在 setup 里闭包住旧的 t（路由切换/重挂载时序下偶发仍显示 key）
   */
  const tFn: I18nGlobalTranslation = (key: string, ...arg: any[]) => {
    if (!key) return ''
    if (!key.includes('.') && !namespace) return key
    const fullKey = getKey(namespace, key)
    if (!i18n) return fullKey
    //@ts-ignore
    return i18n.global.t(fullKey, ...(arg as I18nTranslationRestParameters))
  }

  if (!i18n) {
    return { t: tFn }
  }

  const { t: _omit, ...methods } = i18n.global
  return {
    ...methods,
    t: tFn
  }
}

export const t = (key: string) => key

/** 后端菜单名即文章/内容标题，始终原样展示（不做 backendMenu 国际化） */
const MENU_TITLE_AS_CONTENT = new Set<string>([
  '富文本综合示例公告',
  '节假日加班与调休规定'
])

/**
 * 菜单标题多语言：含 . 视为 i18n key，否则视为后端菜单名用 backendMenu.xxx 解析
 * 未找到翻译时返回原标题，避免显示 backendMenu.xxx
 */
export const useTranslateMenuTitle = () => {
  const { t } = useI18n()
  return (title: string | undefined) => {
    if (!title) return ''
    const raw = String(title).trim()
    if (MENU_TITLE_AS_CONTENT.has(raw)) return raw
    const key = raw.includes('.') ? raw : `backendMenu.${raw}`
    const result = t(key)
    if (result === key || result.startsWith('backendMenu.')) return raw
    return result
  }
}
