import type { App } from 'vue'
import { createI18n } from 'vue-i18n'
import { useLocaleStoreWithOut } from '@/store/modules/locale'
import type { I18n, I18nOptions } from 'vue-i18n'
import { setHtmlPageLang } from './helper'
import { deepCloneLocale, deepMerge } from '@/locales/helpers'

export let i18n: ReturnType<typeof createI18n>

const buildMessages = async (lang: string): Promise<Record<string, any>> => {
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
  const message = await buildMessages(locale.lang)

  setHtmlPageLang(locale.lang)

  localeStore.setCurrentLocale({
    lang: locale.lang
    // elLocale: elLocal
  })

  return {
    legacy: false,
    locale: locale.lang,
    fallbackLocale: locale.lang,
    messages: {
      [locale.lang]: message
    },
    availableLocales: localeMap.map((v) => v.lang),
    sync: true,
    silentTranslationWarn: true,
    missingWarn: false,
    silentFallbackWarn: true
  }
}

export const setupI18n = async (app: App<Element>) => {
  const options = await createI18nOptions()
  i18n = createI18n(options) as I18n
  app.use(i18n)
}
