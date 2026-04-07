import { defineStore } from 'pinia'
import { store } from '../index'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'
import ja from 'element-plus/es/locale/lang/ja'

/** Element Plus 日语包：分页「总计」等修正为纯日语（与官方 ja 包一致） */
const elLocaleJa = {
  ...ja,
  el: {
    ...ja.el,
    pagination: {
      ...ja.el.pagination,
      total: '合計 {total} 件',
      pagesize: '件/ページ'
    }
  }
}
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
import type { LocaleDropdownType } from '@/types/localeDropdown'

const { wsCache } = useCache()

const elLocaleMap: Record<string, any> = {
  'zh-CN': zhCn,
  en,
  ja: elLocaleJa
}
interface LocaleState {
  currentLocale: LocaleDropdownType
  localeMap: LocaleDropdownType[]
}

export const useLocaleStore = defineStore('locales', {
  state: (): LocaleState => {
    return {
      currentLocale: {
        lang: wsCache.get(CACHE_KEY.LANG) || 'zh-CN',
        elLocale: elLocaleMap[wsCache.get(CACHE_KEY.LANG) || 'zh-CN']
      },
      // 多语言：中文、English、日本語
      localeMap: [
        { lang: 'zh-CN', name: '简体中文' },
        { lang: 'en', name: 'English' },
        { lang: 'ja', name: '日本語' }
      ]
    }
  },
  getters: {
    getCurrentLocale(): LocaleDropdownType {
      return this.currentLocale
    },
    getLocaleMap(): LocaleDropdownType[] {
      return this.localeMap
    }
  },
  actions: {
    setCurrentLocale(localeMap: LocaleDropdownType) {
      // this.locale = Object.assign(this.locale, localeMap)
      this.currentLocale.lang = localeMap?.lang
      this.currentLocale.elLocale = elLocaleMap[localeMap?.lang] ?? elLocaleMap['zh-CN']
      wsCache.set(CACHE_KEY.LANG, localeMap?.lang)
    }
  }
})

export const useLocaleStoreWithOut = () => {
  return useLocaleStore(store)
}
