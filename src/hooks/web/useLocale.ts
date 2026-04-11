import { buildMessages, i18n, silenceGlobalComposerWarn } from '@/plugins/vueI18n'
import { useLocaleStoreWithOut } from '@/store/modules/locale'
import { setHtmlPageLang } from '@/plugins/vueI18n/helper'

const setI18nLanguage = (locale: LocaleType) => {
  const localeStore = useLocaleStoreWithOut()

  if (i18n.mode === 'legacy') {
    i18n.global.locale = locale
  } else {
    ;(i18n.global.locale as any).value = locale
  }
  localeStore.setCurrentLocale({
    lang: locale
  })
  setHtmlPageLang(locale)
}

export const useLocale = () => {
  // Switching the language will change the locale of useI18n
  // And submit to configuration modification
  const changeLocale = async (locale: LocaleType) => {
    const globalI18n = i18n.global
    const zh = await buildMessages('zh-CN')
    globalI18n.setLocaleMessage('zh-CN', zh)
    globalI18n.setLocaleMessage('zh', zh)
    globalI18n.setLocaleMessage(locale, await buildMessages(locale))
    const fallback = locale === 'zh-CN' || locale === 'zh' ? false : (['zh-CN'] as const)
    const g = globalI18n as any
    if (g.fallbackLocale != null && typeof g.fallbackLocale === 'object' && 'value' in g.fallbackLocale) {
      g.fallbackLocale.value = fallback
    }
    silenceGlobalComposerWarn()
    setI18nLanguage(locale)
  }

  return {
    changeLocale
  }
}
