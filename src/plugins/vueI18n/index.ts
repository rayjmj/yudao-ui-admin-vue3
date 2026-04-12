import type { App } from 'vue'
import { createI18n } from 'vue-i18n'
import { useLocaleStoreWithOut } from '@/store/modules/locale'
import type { I18n, I18nOptions } from 'vue-i18n'
import { setHtmlPageLang } from './helper'
import { deepCloneLocale, deepMerge } from '@/utils/localeHelpers'

export let i18n: ReturnType<typeof createI18n>

/**
 * Composition 模式下 devtools / 部分初始化时序下，createI18n 传入的 fallbackWarn 偶发未同步到运行时 context；
 * 初始化与切换语言后强制关闭「回退到 zh」类 intlify 控制台告警（与 fallbackWarn: false 语义一致）。
 */
export function silenceGlobalComposerWarn() {
  if (!i18n || i18n.mode !== 'composition') return
  const g = i18n.global as any
  if ('fallbackWarn' in g) g.fallbackWarn = false
  if ('missingWarn' in g) g.missingWarn = false
}

/** 与首屏一致：非 zh-CN 语言在中文包基础上 deepMerge，避免切换语言后丢键、触发 intlify 回退告警 */
export const buildMessages = async (lang: string): Promise<Record<string, any>> => {
  const zhMessages = (await import('../../locales/zh-CN.ts')).default ?? {}
  if (lang === 'zh-CN') {
    return zhMessages
  }
  const curMessages = (await import(`../../locales/${lang}.ts`)).default ?? {}
  if (lang === 'en') {
    return deepMerge(deepCloneLocale(zhMessages), curMessages)
  }
  if (lang === 'ja') {
    const enMessages = (await import('../../locales/en.ts')).default ?? {}
    const base = deepMerge(deepCloneLocale(zhMessages), enMessages)
    return deepMerge(base, curMessages)
  }
  return deepMerge(deepCloneLocale(zhMessages), curMessages)
}

const createI18nOptions = async (): Promise<I18nOptions> => {
  const localeStore = useLocaleStoreWithOut()
  const locale = localeStore.getCurrentLocale
  const localeMap = localeStore.getLocaleMap
  const lang = locale.lang
  const zhMessages = await buildMessages('zh-CN')
  const message = lang === 'zh-CN' ? zhMessages : await buildMessages(lang)

  /** 同时注册 `zh`，避免个别场景显式 locale 为 `zh` 时缺表 */
  const messages: Record<string, any> = {
    'zh-CN': zhMessages,
    zh: zhMessages,
    [lang]: message
  }

  setHtmlPageLang(lang)

  localeStore.setCurrentLocale({
    lang
    // elLocale: elLocal
  })

  /** 仅回退到 zh-CN；zh 与 zh-CN 共用同一套文案，链式再回退到 zh 会触发 intlify FALLBACK_TO_TRANSLATE 告警 */
  const fallbackLocale: I18nOptions['fallbackLocale'] =
    lang === 'zh-CN' || lang === 'zh' ? false : ['zh-CN']

  return {
    legacy: false,
    locale: lang,
    fallbackLocale,
    messages,
    availableLocales: localeMap.map((v) => v.lang),
    sync: true,
    silentTranslationWarn: true,
    missingWarn: false,
    /** Legacy 选项；Composition 模式下 createComposer 只读取 fallbackWarn，默认 true 会刷屏 */
    silentFallbackWarn: true,
    fallbackWarn: false
  }
}

export const setupI18n = async (app: App<Element>) => {
  const options = await createI18nOptions()
  i18n = createI18n(options) as I18n
  app.use(i18n)
  silenceGlobalComposerWarn()
}
